import React, { useState, useEffect, useContext } from 'react'
import {
  Avatar,
  Button,
  Card,
  Col,
  Divider,
  Input,
  message,
  Row,
  Steps,
  Typography,
  Form,
  Space,
  Tag,
  Progress,
  Badge,
  Upload
} from 'antd'
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  CheckCircleOutlined,
  UserOutlined,
  PhoneOutlined,
  SafetyCertificateOutlined,
  CarOutlined,
  SettingOutlined,
  MailOutlined,
  CopyOutlined,
  EnvironmentOutlined,
  CalendarOutlined,
  ShoppingCartOutlined,
  InboxOutlined
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { client } from '../../Core/client'
import CustomSelect from '../../Core/common/CustomSelect'
import { AuthContext } from '../../Core/Auth/AuthContext'
import './alloyRegistration.css'

const { Title, Text, Paragraph } = Typography
const { Step } = Steps
const { Dragger } = Upload

const AlloyRegistrationCopy = () => {
  const navigate = useNavigate()
  const { isAuthenticated, user, dealerInfo } = useContext(AuthContext)

  const [currentStep, setCurrentStep] = useState(0)
  const [form] = Form.useForm()
  const [isLoading, setIsLoading] = useState(false)
  const [submitLoading, setSubmitLoading] = useState(false)
  const [otpLoading, setOtpLoading] = useState(false)
  const [checkOtp, setCheckOtp] = useState(false)
  const [registrationId, setRegistrationId] = useState(null)

  // Form state
  const [alloyWarranty, setAlloyWarranty] = useState({
    customer_name: '',
    mobile_no: '',
    warranty_card_no: '',
    dop: '',
    vehicle_no: '',
    vehicle_model: '',
    no_of_alloys: 1,
    amount: '',
    otp: '',
    otp_verified: 'NotVerified',
    register_status: 'Draft',
    warranty_card_image: null,
    invoice_image: null
  })

  // Dropdown data
  const [alloys, setAlloys] = useState([])
  const [inches, setInches] = useState([])
  const [pcds, setPcds] = useState([])
  const [holes, setHoles] = useState([])
  const [finishes, setFinishes] = useState([])
  const [alloyModal, setAlloyModal] = useState('')

  // Authentication check
  useEffect(() => {
    if (!isAuthenticated) {
      message.error('Please login to register warranty')
      navigate('/login')
      return
    }
  }, [isAuthenticated, navigate])

  // Fetch dropdown data
  useEffect(() => {
    if (isAuthenticated) {
      fetchDropdownData()
    }
  }, [isAuthenticated])

  const fetchDropdownData = async () => {
    setIsLoading(true)
    try {
      const [alloysRes, inchesRes, pcdsRes, holesRes, finishesRes] =
        await Promise.all([
          client.get('/alloys'),
          client.get('/inches'),
          client.get('/pcds'),
          client.get('/holes'),
          client.get('/finishes')
        ])

      // Add null checks and ensure arrays
      setAlloys(Array.isArray(alloysRes.data) ? alloysRes.data : [])
      setInches(Array.isArray(inchesRes.data) ? inchesRes.data : [])
      setPcds(Array.isArray(pcdsRes.data) ? pcdsRes.data : [])
      setHoles(Array.isArray(holesRes.data) ? holesRes.data : [])
      setFinishes(Array.isArray(finishesRes.data) ? finishesRes.data : [])
    } catch (error) {
      console.error('Error fetching dropdown data:', error)
      message.error('Failed to load form data. Please refresh the page.')

      // Set empty arrays as fallback
      setAlloys([])
      setInches([])
      setPcds([])
      setHoles([])
      setFinishes([])
    } finally {
      setIsLoading(false)
    }
  }

  const updateAlloyWarranty = (field, value) => {
    setAlloyWarranty(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const nextStep = async () => {
    try {
      await form.validateFields()
      if (currentStep < steps.length - 1) {
        setCurrentStep(currentStep + 1)
      }
    } catch (error) {
      message.error('Please fill all required fields')
    }
  }

  const prevStep = () => {
    setCurrentStep(currentStep - 1)
  }

  const generateOtp = async () => {
    if (!alloyWarranty.mobile_no) {
      message.error('Mobile number is required to generate OTP')
      return
    }

    setOtpLoading(true)
    try {
      const response = await client.post('/warranty/generate-otp', {
        mobile_no: parseInt(alloyWarranty.mobile_no),
        registration_id: registrationId
      })

      if (response.data.success) {
        message.success('OTP sent successfully to your mobile number')
        updateAlloyWarranty('otp', '')
      } else {
        throw new Error(response.data.message || 'Failed to generate OTP')
      }
    } catch (error) {
      console.error('OTP generation error:', error)
      message.error(error.response?.data?.message || 'Failed to generate OTP')
    } finally {
      setOtpLoading(false)
    }
  }

  const verifyOtp = async () => {
    if (!alloyWarranty.otp) {
      message.error('Please enter OTP')
      return
    }

    setOtpLoading(true)
    try {
      const response = await client.post('/warranty/verify-otp', {
        mobile_no: parseInt(alloyWarranty.mobile_no),
        otp: alloyWarranty.otp,
        registration_id: registrationId
      })

      if (response.data.success) {
        message.success('OTP verified successfully! Warranty activated.')
        updateAlloyWarranty('otp_verified', 'Verified')
        setTimeout(() => {
          navigate('/warranty-dashboard')
        }, 2000)
      } else {
        throw new Error(response.data.message || 'Invalid OTP')
      }
    } catch (error) {
      console.error('OTP verification error:', error)
      message.error(error.response?.data?.message || 'Invalid OTP')
    } finally {
      setOtpLoading(false)
    }
  }

  const submitWarranty = async () => {
    try {
      await form.validateFields()
      setSubmitLoading(true)

      const warrantyData = {
        ...alloyWarranty,
        dealer_id: dealerInfo?.id || dealerInfo?.dealer_id,
        mobile_no: parseInt(alloyWarranty.mobile_no),
        no_of_alloys: parseInt(alloyWarranty.no_of_alloys),
        amount: alloyWarranty.amount ? parseInt(alloyWarranty.amount) : null,
        alloy_model: parseInt(alloyModal),
        product_type: 'alloy',
        register_type: 'WR',
        product_specification: ' ',
        entered_at: 'Dealer',
        register_status: 'Draft',
        otp_verified: 'NotVerified'
      }

      const response = await client.post(
        '/warranty/register-alloy',
        warrantyData
      )

      if (response.data.success) {
        message.success('Warranty registered successfully!')
        setRegistrationId(response.data.data.id)
        setCheckOtp(true)
      } else {
        throw new Error(response.data.message || 'Registration failed')
      }
    } catch (error) {
      console.error('Warranty registration error:', error)
      message.error(
        error.response?.data?.message || 'Failed to register warranty'
      )
    } finally {
      setSubmitLoading(false)
    }
  }

  const steps = [
    {
      title: 'Customer',
      icon: <UserOutlined />,
      description: 'Basic Details'
    },
    {
      title: 'Warranty',
      icon: <SafetyCertificateOutlined />,
      description: 'Card Information'
    },
    {
      title: 'Product',
      icon: <SettingOutlined />,
      description: 'Alloy Details'
    },
    {
      title: 'Vehicle',
      icon: <CarOutlined />,
      description: 'Vehicle Information'
    },
    {
      title: 'Review',
      icon: <CheckCircleOutlined />,
      description: 'Submit & Verify'
    }
  ]

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className='step-container'>
            <div className='step-header mb-6'>
              <div className='step-icon mb-3'>
                <UserOutlined className='text-3xl text-red-600' />
              </div>
              <Title level={3} className='mb-2 text-gray-800'>
                Customer Information
              </Title>
              <Text className='text-gray-600'>
                Let's start with basic customer details
              </Text>
            </div>

            <Form form={form} layout='vertical' className='mobile-form'>
              <div className='form-group mb-6'>
                <Form.Item
                  label={<Text className='form-label'>Customer Name</Text>}
                  name='customerName'
                  rules={[
                    { required: true, message: 'Customer name is required' },
                    { max: 50, message: 'Name cannot exceed 50 characters' }
                  ]}
                >
                  <Input
                    size='large'
                    placeholder='Enter customer full name'
                    value={alloyWarranty.customer_name}
                    onChange={e =>
                      updateAlloyWarranty('customer_name', e.target.value)
                    }
                    className='modern-input'
                  />
                </Form.Item>
              </div>

              <div className='form-group mb-6'>
                <Form.Item
                  label={<Text className='form-label'>Mobile Number</Text>}
                  name='mobileNumber'
                  rules={[
                    { required: true, message: 'Mobile number is required' },
                    {
                      pattern: /^[6-9]\d{9}$/,
                      message: 'Enter valid 10-digit mobile number'
                    }
                  ]}
                >
                  <Input
                    size='large'
                    placeholder='Enter 10-digit mobile number'
                    value={alloyWarranty.mobile_no}
                    onChange={e =>
                      updateAlloyWarranty('mobile_no', e.target.value)
                    }
                    className='modern-input'
                    prefix={<PhoneOutlined className='text-gray-400' />}
                  />
                </Form.Item>
              </div>

              <div className='form-group mb-6'>
                <Form.Item
                  label={<Text className='form-label'>Date of Purchase</Text>}
                  name='dateOfPurchase'
                  rules={[
                    { required: true, message: 'Date of purchase is required' }
                  ]}
                >
                  <Input
                    size='large'
                    type='date'
                    value={alloyWarranty.dop}
                    onChange={e => updateAlloyWarranty('dop', e.target.value)}
                    className='modern-input'
                    max={new Date().toISOString().split('T')[0]}
                  />
                </Form.Item>
              </div>
            </Form>
          </div>
        )

      case 1:
        return (
          <div className='step-container'>
            <div className='step-header mb-6'>
              <div className='step-icon mb-3'>
                <SafetyCertificateOutlined className='text-3xl text-red-600' />
              </div>
              <Title level={3} className='mb-2 text-gray-800'>
                Warranty Card Details
              </Title>
              <Text className='text-gray-600'>
                Please provide warranty card information
              </Text>
            </div>

            <Form form={form} layout='vertical' className='mobile-form'>
              <div className='form-group mb-6'>
                <Form.Item
                  label={
                    <Text className='form-label'>Warranty Card Number</Text>
                  }
                  name='warrantyCard'
                  rules={[
                    {
                      required: true,
                      message: 'Warranty card number is required'
                    },
                    {
                      max: 20,
                      message: 'Card number cannot exceed 20 characters'
                    }
                  ]}
                >
                  <Input
                    size='large'
                    placeholder='Enter warranty card number'
                    value={alloyWarranty.warranty_card_no}
                    onChange={e =>
                      updateAlloyWarranty('warranty_card_no', e.target.value)
                    }
                    className='modern-input'
                  />
                </Form.Item>
              </div>

              <div className='form-group mb-6'>
                <Form.Item
                  label={
                    <Text className='form-label'>Purchase Amount (₹)</Text>
                  }
                  name='amount'
                >
                  <Input
                    size='large'
                    type='number'
                    placeholder='Enter purchase amount'
                    value={alloyWarranty.amount}
                    onChange={e =>
                      updateAlloyWarranty('amount', e.target.value)
                    }
                    className='modern-input'
                    prefix={<Text className='text-gray-400'>₹</Text>}
                  />
                </Form.Item>
              </div>

              <div className='form-group mb-6'>
                <Form.Item
                  label={
                    <Text className='form-label'>Warranty Card Image</Text>
                  }
                >
                  <Dragger
                    name='warranty_card_image'
                    maxCount={1}
                    onChange={info => {
                      const file = info.file.originFileObj
                      if (file) {
                        updateAlloyWarranty('warranty_card_image', file)
                      }
                    }}
                    beforeUpload={file => {
                      return false
                    }}
                  >
                    <p className='ant-upload-text'>
                      Click or drag file to this area to upload
                    </p>
                  </Dragger>
                </Form.Item>
              </div>

              <div className='form-group mb-6'>
                <Form.Item
                  label={<Text className='form-label'>Invoice Image</Text>}
                >
                  <Dragger
                    name='invoice_image'
                    maxCount={1}
                    onChange={info => {
                      const file = info.file.originFileObj
                      if (file) {
                        updateAlloyWarranty('invoice_image', file)
                      }
                    }}
                    beforeUpload={file => {
                      return false
                    }}
                  >
                    <p className='ant-upload-text'>
                      Click or drag file to this area to upload
                    </p>
                  </Dragger>
                </Form.Item>
              </div>
            </Form>
          </div>
        )

      case 2:
        return (
          <div className='step-container'>
            <div className='step-header mb-6'>
              <div className='step-icon mb-3'>
                <SettingOutlined className='text-3xl text-red-600' />
              </div>
              <Title level={3} className='mb-2 text-gray-800'>
                Alloy Wheel Details
              </Title>
              <Text className='text-gray-600'>
                Specify your alloy wheel specifications
              </Text>
            </div>

            <Form form={form} layout='vertical' className='mobile-form'>
              <div className='form-group mb-6'>
                <Form.Item
                  label={<Text className='form-label'>Alloy Model</Text>}
                  name='alloyModel'
                  rules={[
                    { required: true, message: 'Please select alloy model' }
                  ]}
                >
                  <CustomSelect
                    size='large'
                    list={alloys}
                    placeholder='Select alloy model'
                    name='modalName'
                    value={alloyModal}
                    onChange={setAlloyModal}
                    className='modern-select'
                  />
                </Form.Item>
              </div>

              <div className='form-group mb-6'>
                <Form.Item
                  label={<Text className='form-label'>Number of Alloys</Text>}
                  name='numberOfAlloys'
                  rules={[
                    { required: true, message: 'Number of alloys is required' },
                    {
                      type: 'number',
                      min: 1,
                      max: 10,
                      message: 'Number must be between 1 and 10'
                    }
                  ]}
                >
                  <Input
                    size='large'
                    type='number'
                    min={1}
                    max={10}
                    placeholder='Enter number of alloys'
                    value={alloyWarranty.no_of_alloys}
                    onChange={e =>
                      updateAlloyWarranty('no_of_alloys', e.target.value)
                    }
                    className='modern-input'
                  />
                </Form.Item>
              </div>

              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12}>
                  <Form.Item
                    label={<Text className='form-label'>Size (Inches)</Text>}
                    name='inches'
                  >
                    <CustomSelect
                      size='large'
                      list={inches}
                      placeholder='Select size'
                      name='inches'
                      className='modern-select'
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    label={<Text className='form-label'>PCD</Text>}
                    name='pcd'
                  >
                    <CustomSelect
                      size='large'
                      list={pcds}
                      placeholder='Select PCD'
                      name='pcd'
                      className='modern-select'
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12}>
                  <Form.Item
                    label={<Text className='form-label'>Holes</Text>}
                    name='holes'
                  >
                    <CustomSelect
                      size='large'
                      list={holes}
                      placeholder='Select holes'
                      name='holes'
                      className='modern-select'
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    label={<Text className='form-label'>Finish</Text>}
                    name='finish'
                  >
                    <CustomSelect
                      size='large'
                      list={finishes}
                      placeholder='Select finish'
                      name='finish'
                      className='modern-select'
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Form>
          </div>
        )

      case 3:
        return (
          <div className='step-container'>
            <div className='step-header mb-6'>
              <div className='step-icon mb-3'>
                <CarOutlined className='text-3xl text-red-600' />
              </div>
              <Title level={3} className='mb-2 text-gray-800'>
                Vehicle Information
              </Title>
              <Text className='text-gray-600'>Details about your vehicle</Text>
            </div>

            <Form form={form} layout='vertical' className='mobile-form'>
              <div className='form-group mb-6'>
                <Form.Item
                  label={<Text className='form-label'>Vehicle Number</Text>}
                  name='vehicleNumber'
                  rules={[
                    { required: true, message: 'Vehicle number is required' },
                    {
                      pattern: /^[A-Z]{2}[0-9]{2}[A-Z]{2}[0-9]{4}$/,
                      message: 'Enter valid vehicle number (e.g., KA01AB1234)'
                    }
                  ]}
                >
                  <Input
                    size='large'
                    placeholder='Enter vehicle number (e.g., KA01AB1234)'
                    value={alloyWarranty.vehicle_no}
                    onChange={e =>
                      updateAlloyWarranty(
                        'vehicle_no',
                        e.target.value.toUpperCase()
                      )
                    }
                    className='modern-input'
                    prefix={<EnvironmentOutlined className='text-gray-400' />}
                  />
                </Form.Item>
              </div>

              <div className='form-group mb-6'>
                <Form.Item
                  label={<Text className='form-label'>Vehicle Model</Text>}
                  name='vehicleModel'
                  rules={[
                    { required: true, message: 'Vehicle model is required' },
                    {
                      max: 30,
                      message: 'Model name cannot exceed 30 characters'
                    }
                  ]}
                >
                  <Input
                    size='large'
                    placeholder='Enter vehicle model (e.g., Thar, Scorpio)'
                    value={alloyWarranty.vehicle_model}
                    onChange={e =>
                      updateAlloyWarranty('vehicle_model', e.target.value)
                    }
                    className='modern-input'
                  />
                </Form.Item>
              </div>
            </Form>
          </div>
        )

      case 4:
        return (
          <div className='step-container'>
            <div className='step-header mb-6'>
              <div className='step-icon mb-3'>
                <CheckCircleOutlined className='text-3xl text-green-600' />
              </div>
              <Title level={3} className='mb-2 text-gray-800'>
                Review & Submit
              </Title>
              <Text className='text-gray-600'>
                Please review all information before submitting
              </Text>
            </div>

            <div className='review-summary'>
              <div className='review-section mb-6 p-4 bg-gray-50 rounded-lg'>
                <Title level={4} className='mb-3 text-red-600'>
                  Customer Information
                </Title>
                <div className='review-grid'>
                  <div className='review-item mb-3'>
                    <Text type='secondary' className='review-label'>
                      Customer Name
                    </Text>
                    <Text strong className='review-value'>
                      {alloyWarranty.customer_name}
                    </Text>
                  </div>
                  <div className='review-item mb-3'>
                    <Text type='secondary' className='review-label'>
                      Mobile Number
                    </Text>
                    <Text strong className='review-value'>
                      {alloyWarranty.mobile_no}
                    </Text>
                  </div>
                  <div className='review-item mb-3'>
                    <Text type='secondary' className='review-label'>
                      Date of Purchase
                    </Text>
                    <Text strong className='review-value'>
                      {alloyWarranty.dop}
                    </Text>
                  </div>
                </div>
              </div>

              <div className='review-section mb-6 p-4 bg-gray-50 rounded-lg'>
                <Title level={4} className='mb-3 text-red-600'>
                  Warranty Details
                </Title>
                <div className='review-grid'>
                  <div className='review-item mb-3'>
                    <Text type='secondary' className='review-label'>
                      Warranty Card Number
                    </Text>
                    <Text strong className='review-value'>
                      {alloyWarranty.warranty_card_no}
                    </Text>
                  </div>
                  {alloyWarranty.amount && (
                    <div className='review-item mb-3'>
                      <Text type='secondary' className='review-label'>
                        Purchase Amount
                      </Text>
                      <Text strong className='review-value'>
                        ₹{alloyWarranty.amount}
                      </Text>
                    </div>
                  )}
                </div>
              </div>

              <div className='review-section mb-6 p-4 bg-gray-50 rounded-lg'>
                <Title level={4} className='mb-3 text-red-600'>
                  Product Details
                </Title>
                <div className='review-grid'>
                  <div className='review-item mb-3'>
                    <Text type='secondary' className='review-label'>
                      Alloy Model
                    </Text>
                    <Text strong className='review-value'>
                      {alloys.find(a => a.id == alloyModal)?.modalName ||
                        'Not selected'}
                    </Text>
                  </div>
                  <div className='review-item mb-3'>
                    <Text type='secondary' className='review-label'>
                      Number of Alloys
                    </Text>
                    <Text strong className='review-value'>
                      {alloyWarranty.no_of_alloys}
                    </Text>
                  </div>
                </div>
              </div>

              <div className='review-section mb-6 p-4 bg-gray-50 rounded-lg'>
                <Title level={4} className='mb-3 text-red-600'>
                  Vehicle Information
                </Title>
                <div className='review-grid'>
                  <div className='review-item mb-3'>
                    <Text type='secondary' className='review-label'>
                      Vehicle Number
                    </Text>
                    <Text strong className='review-value'>
                      {alloyWarranty.vehicle_no}
                    </Text>
                  </div>
                  <div className='review-item mb-3'>
                    <Text type='secondary' className='review-label'>
                      Vehicle Model
                    </Text>
                    <Text strong className='review-value'>
                      {alloyWarranty.vehicle_model}
                    </Text>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  const renderOtpVerification = () => (
    <div className='otp-container text-center'>
      <div className='otp-header mb-6'>
        <div className='success-icon mb-4'>
          <CheckCircleOutlined className='text-6xl text-green-500' />
        </div>
        <Title level={2} className='mb-3 text-gray-800'>
          Registration Complete!
        </Title>
        <Text className='text-lg text-gray-600 mb-4'>
          Your warranty has been registered successfully.
        </Text>
        <Text className='text-sm text-gray-500'>
          Please verify with OTP to activate your warranty
        </Text>
      </div>

      {alloyWarranty.otp === '' && (
        <div className='generate-otp-section mb-6'>
          <Button
            type='primary'
            size='large'
            onClick={generateOtp}
            loading={otpLoading}
            className='generate-otp-btn w-full mb-4'
          >
            Generate OTP
          </Button>
          <Text className='text-sm text-gray-500'>
            An OTP will be sent to {alloyWarranty.mobile_no}
          </Text>
        </div>
      )}

      {alloyWarranty.otp !== '' &&
        alloyWarranty.otp_verified === 'NotVerified' && (
          <div className='verify-otp-section'>
            <div className='otp-input-group mb-6'>
              <Form.Item
                label={<Text className='form-label'>Enter OTP</Text>}
                className='mb-4'
              >
                <Input
                  size='large'
                  placeholder='Enter 6-digit OTP'
                  value={alloyWarranty.otp}
                  onChange={e => updateAlloyWarranty('otp', e.target.value)}
                  className='modern-input text-center'
                  maxLength={6}
                />
              </Form.Item>

              <Button
                type='primary'
                size='large'
                onClick={verifyOtp}
                loading={otpLoading}
                className='verify-otp-btn w-full'
              >
                Verify OTP
              </Button>
            </div>

            <Button
              type='link'
              onClick={generateOtp}
              loading={otpLoading}
              className='resend-otp-btn'
            >
              Resend OTP
            </Button>
          </div>
        )}

      {alloyWarranty.otp_verified === 'Verified' && (
        <div className='verification-success'>
          <div className='success-message mb-6 p-4 bg-green-50 rounded-lg'>
            <CheckCircleOutlined className='text-green-500 text-2xl mb-2' />
            <Title level={4} className='text-green-700 mb-2'>
              Warranty Activated!
            </Title>
            <Text className='text-green-600'>
              Your warranty has been successfully activated.
            </Text>
          </div>

          <Button
            type='primary'
            size='large'
            onClick={() => navigate('/warranty-dashboard')}
            className='dashboard-btn w-full'
          >
            Go to Dashboard
          </Button>
        </div>
      )}
    </div>
  )

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className='warranty-registration-app'>
      {/* Header */}
      <header className='app-header bg-white shadow-sm border-b border-gray-200'>
        <div className='container mx-auto px-4'>
          <div className='flex items-center justify-between h-16'>
            <div className='flex items-center space-x-4'>
              <div className='logo-container'>
                <img
                  src='/api/placeholder/120/40'
                  alt='Plati India'
                  className='h-10 w-auto'
                />
              </div>
              <div className='brand-text hidden sm:block'>
                <Title level={4} className='mb-0 text-gray-800'>
                  Plati India
                </Title>
                <Text className='text-xs text-gray-500'>
                  Premium Alloy Wheels
                </Text>
              </div>
            </div>

            {dealerInfo && (
              <div className='dealer-info flex items-center space-x-3'>
                <Avatar icon={<UserOutlined />} className='bg-red-600' />
                <div className='dealer-details hidden sm:block'>
                  <Text strong className='text-sm'>
                    {dealerInfo.dealerName}
                  </Text>
                  <Text className='text-xs text-gray-500 block'>
                    {dealerInfo.email}
                  </Text>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className='hero-section bg-gradient-to-r from-red-600 to-red-700 text-white py-8'>
        <div className='container mx-auto px-4 text-center'>
          <Title level={1} className='text-white mb-4'>
            Warranty Registration
          </Title>
          <Paragraph className='text-lg text-red-100 mb-6'>
            Register your Plati alloy wheels for warranty protection and peace
            of mind
          </Paragraph>

          <div className='features-grid grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto'>
            <div className='feature-item text-center'>
              <SafetyCertificateOutlined className='text-2xl mb-2' />
              <Text className='text-sm text-red-100'>1 Year Warranty</Text>
            </div>
            <div className='feature-item text-center'>
              <PhoneOutlined className='text-2xl mb-2' />
              <Text className='text-sm text-red-100'>24/7 Support</Text>
            </div>
            <div className='feature-item text-center'>
              <CheckCircleOutlined className='text-2xl mb-2' />
              <Text className='text-sm text-red-100'>Easy Process</Text>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className='main-content py-8 min-h-screen bg-gray-50'>
        <div className='container mx-auto px-4 max-w-4xl'>
          {!checkOtp ? (
            <>
              {/* Progress Steps */}
              <div className='steps-container mb-8'>
                <Steps
                  current={currentStep}
                  className='custom-steps'
                  responsive={true}
                  size='small'
                >
                  {steps.map((step, index) => (
                    <Step
                      key={index}
                      title={<span className='step-title'>{step.title}</span>}
                      description={
                        <span className='step-description'>
                          {step.description}
                        </span>
                      }
                      icon={step.icon}
                    />
                  ))}
                </Steps>
              </div>

              {/* Form Content */}
              <Card className='form-card shadow-lg border-0 rounded-lg'>
                <div className='form-content'>{renderStepContent()}</div>

                {/* Navigation Buttons */}
                <div className='form-actions mt-8 pt-6 border-t border-gray-200'>
                  <div className='button-group flex flex-col sm:flex-row gap-4'>
                    {currentStep > 0 && (
                      <Button
                        size='large'
                        onClick={prevStep}
                        className='prev-btn border-gray-300 text-gray-600 hover:border-red-400 hover:text-red-600'
                        icon={<ArrowLeftOutlined />}
                      >
                        Previous
                      </Button>
                    )}

                    {currentStep < steps.length - 1 ? (
                      <Button
                        type='primary'
                        size='large'
                        onClick={nextStep}
                        className='next-btn bg-red-600 border-red-600 hover:bg-red-700 hover:border-red-700 flex-1'
                        icon={<ArrowRightOutlined />}
                        iconPosition='end'
                      >
                        Continue
                      </Button>
                    ) : (
                      <Button
                        type='primary'
                        size='large'
                        onClick={submitWarranty}
                        loading={submitLoading}
                        className='submit-btn bg-green-600 border-green-600 hover:bg-green-700 hover:border-green-700 flex-1'
                        icon={<CheckCircleOutlined />}
                        iconPosition='end'
                      >
                        Submit Registration
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            </>
          ) : (
            <Card className='otp-card shadow-lg border-0 rounded-lg'>
              {renderOtpVerification()}
            </Card>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className='app-footer bg-gray-900 text-white py-8'>
        <div className='container mx-auto px-4'>
          <div className='footer-content text-center'>
            <div className='footer-logo mb-4'>
              <img
                src='/api/placeholder/120/40'
                alt='Plati India'
                className='h-8 w-auto mx-auto opacity-80'
              />
            </div>

            <div className='footer-info mb-4'>
              <Text className='text-gray-300'>
                © 2025 Plati India Pvt. Ltd. All rights reserved.
              </Text>
            </div>

            <div className='footer-contact'>
              <div className='contact-info flex flex-col sm:flex-row justify-center items-center gap-4 text-sm text-gray-400'>
                <div className='contact-item flex items-center gap-2'>
                  <PhoneOutlined />
                  <span>+91-99157-04380</span>
                </div>
                <div className='contact-item flex items-center gap-2'>
                  <MailOutlined />
                  <span>sales@platiindia.com</span>
                </div>
                <div className='contact-item flex items-center gap-2'>
                  <EnvironmentOutlined />
                  <span>Ludhiana, Punjab</span>
                </div>
              </div>
            </div>

            <div className='footer-links mt-4 pt-4 border-t border-gray-700'>
              <div className='links-grid flex flex-wrap justify-center gap-4 text-sm'>
                <a
                  href='#'
                  className='footer-link text-gray-400 hover:text-white'
                >
                  Privacy Policy
                </a>
                <a
                  href='#'
                  className='footer-link text-gray-400 hover:text-white'
                >
                  Terms of Service
                </a>
                <a
                  href='#'
                  className='footer-link text-gray-400 hover:text-white'
                >
                  Warranty Policy
                </a>
                <a
                  href='#'
                  className='footer-link text-gray-400 hover:text-white'
                >
                  Support
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default AlloyRegistrationCopy
