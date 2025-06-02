import React, { useState, useEffect } from 'react'
import './alloyRegistration.css'
import CustomSelect from '../../Core/common/CustomSelect'
import { useAuth } from '../../Core/Auth/AuthContext'
import { client } from '../../Core/client'
import { jwtDecode } from 'jwt-decode'
import {
  Steps,
  Button,
  Form,
  Input,
  Upload,
  Card,
  Row,
  Col,
  Divider,
  Typography,
  Avatar,
  message,
  Select,
  InputNumber
} from 'antd'
import {
  UserOutlined,
  InboxOutlined,
  CheckCircleOutlined,
  ArrowRightOutlined,
  ArrowLeftOutlined,
  PhoneOutlined,
  MailOutlined,
  IdcardOutlined,
  CarOutlined,
  SettingOutlined,
  SafetyOutlined,
  DollarOutlined
} from '@ant-design/icons'

const { Step } = Steps
const { Option } = Select
const { Title, Text } = Typography
const { Dragger } = Upload

const AlloyRegistration = () => {
  const { isAuthenticated, user: dealerInfo, getToken } = useAuth()
  const [currentStep, setCurrentStep] = useState(0)
  const [checkOtp, setCheckOtp] = useState(false)
  const [loading, setLoading] = useState(false)
  const [id, setId] = useState('')
  // State for all dropdown data
  const [alloys, setAlloys] = useState([])
  const [inches, setInches] = useState([])
  const [pcds, setPcds] = useState([])
  const [holes, setHoles] = useState([])
  const [finishes, setFinishes] = useState([])

  // State for selected values
  const [alloyModal, setAlloyModal] = useState('')
  const [alloyInches, setAlloyInches] = useState('')
  const [alloyPcd, setAlloyPcd] = useState('')
  const [alloyHoles, setAlloyHoles] = useState('')
  const [alloyFinish, setAlloyFinish] = useState('')

  // Main warranty object
  const [alloyWarranty, setAlloyWarranty] = useState({
    customer_name: '',
    mobile_no: '',
    warranty_card_no: '',
    dop: '',
    vehicle_no: '',
    vehicle_model: '',
    no_of_alloys: 4,
    amount: '',
    otp: '',
    warranty_card_image: null,
    invoice_image: null,
    id: null
  })

  const steps = [
    {
      title: 'Customer Info',
      icon: <UserOutlined />,
      description: 'Customer details'
    },
    {
      title: 'Warranty Card',
      icon: <IdcardOutlined />,
      description: 'Card information'
    },
    {
      title: 'Alloy Details',
      icon: <SettingOutlined />,
      description: 'Wheel specifications'
    },
    {
      title: 'Vehicle Info',
      icon: <CarOutlined />,
      description: 'Vehicle details'
    },
    {
      title: 'Review & Submit',
      icon: <CheckCircleOutlined />,
      description: 'Final review'
    }
  ]

  // Load all required data on component mount
  useEffect(() => {
    Promise.all([
      client.get('/alloys'),
      client.get('/alloys/inches'),
      client.get('/alloys/pcds'),
      client.get('/alloys/holes'),
      client.get('/alloys/finishes')
    ])
      .then(([alloyRes, inchRes, pcdRes, holesRes, finishRes]) => {
        setAlloys(alloyRes.data || [])
        setInches(inchRes.data || [])
        setPcds(pcdRes.data || [])
        setHoles(holesRes.data || [])
        setFinishes(finishRes.data || [])
      })
      .catch(err => {
        console.error('Failed to load dropdown data:', err)
        message.error('Failed to load form data')
      })
  }, [])

  const nextStep = () => {
    if (validateCurrentStep()) {
      setCurrentStep(current => current + 1)
    }
  }

  const prevStep = () => {
    setCurrentStep(current => current - 1)
  }

  const validateCurrentStep = () => {
    switch (currentStep) {
      case 0:
        if (!alloyWarranty.customer_name || !alloyWarranty.mobile_no) {
          message.error('Please fill in all customer information')
          return false
        }
        break
      case 1:
        if (!alloyWarranty.warranty_card_no || !alloyWarranty.dop) {
          message.error(
            'Please enter warranty card number and date of purchase'
          )
          return false
        }
        break
      case 2:
        if (
          !alloyModal ||
          !alloyInches ||
          !alloyPcd ||
          !alloyHoles ||
          !alloyFinish
        ) {
          message.error('Please select all alloy specifications')
          return false
        }
        break
      case 3:
        if (!alloyWarranty.vehicle_no || !alloyWarranty.vehicle_model) {
          message.error('Please fill in all vehicle information')
          return false
        }
        break
    }
    return true
  }

  const handleSubmit = async () => {
    if (!validateCurrentStep()) return

    try {
      setLoading(true)
      const token = getToken()
      const decodedToken = jwtDecode(token)

      const warrantyData = {
        ...alloyWarranty,
        alloy_model: parseInt(alloyModal),
        inches_id: parseInt(alloyInches),
        pcd_id: parseInt(alloyPcd),
        holes_id: parseInt(alloyHoles),
        finish_id: parseInt(alloyFinish),
        dealer_id: decodedToken.dealer_id,
        mobile_no: parseInt(alloyWarranty.mobile_no),
        amount: alloyWarranty.amount ? parseInt(alloyWarranty.amount) : null
      }

      const response = await client.post('/warranty/alloy', warrantyData)

      if (response.data?.success) {
        message.success('Warranty registered successfully!')
        // Store the warranty ID for OTP operations
        setAlloyWarranty(prev => ({
          ...prev,
          id: response.data.warranty?.id
        }))
        setCheckOtp(true)
      } else {
        message.error(response.data?.message || 'Registration failed')
      }
    } catch (error) {
      console.error('Registration error:', error)
      message.error(error.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const generateOtp = () => {
    // Check if we have a warranty ID
    if (!alloyWarranty.id) {
      message.error('No warranty registration found. Please register first.')
      return
    }

    // generate 6 digit otp
    const otp = Math.floor(100000 + Math.random() * 900000).toString()
    console.log('Generated OTP:', otp)

    // For Ant Design v5 Input.OTP, we can set the string directly
    setAlloyWarranty(prev => ({
      ...prev,
      otp
    }))

    client
      .post(`/alloys/update-otp`, {
        otp,
        id: alloyWarranty.id
      })
      .then(res => {
        console.log('OTP updated successfully:', res)

        // Send OTP via SMS
        client
          .get(
            `http://164.52.195.161/API/SendMsg.aspx?uname=20191618&pass=U5JM1G99&send=PLATII&dest=+91${alloyWarranty.mobile_no}&msg=${otp} is the OTP for Online Registration Process at Plati India Pvt. Ltd&priority=1`
          )
          .then(res => {
            console.log('OTP SMS sent successfully:', res)
            message.success('OTP sent to your mobile number')
          })
          .catch(err => {
            console.log('OTP SMS sending error:', err)
            message.warning(
              'OTP generated but SMS sending failed. Please try again.'
            )
          })
      })
      .catch(err => {
        console.log('OTP update error:', err)
        message.error('Failed to generate OTP. Please try again.')
      })
  }

  const verifyOtp = () => {
    if (!alloyWarranty.userOtp) {
      message.error('Please enter the OTP')
      return
    }

    // Check if we have a warranty ID
    if (!alloyWarranty.id) {
      message.error('No warranty registration found. Please register first.')
      return
    }

    // Get OTP value - In Ant Design v5, the value might be an array or string
    let otpValue = alloyWarranty.userOtp
    if (Array.isArray(otpValue)) {
      otpValue = otpValue.join('')
    } else {
      otpValue = String(otpValue)
    }

    console.log('Verifying OTP:', otpValue)

    // Check if the OTP is complete
    if (otpValue.length !== 6) {
      message.error('Please enter the complete 6-digit OTP')
      return
    }

    client
      .post(`/alloys/verify-otp`, {
        id: alloyWarranty.id,
        otp: otpValue
      })
      .then(res => {
        console.log('OTP verification successful:', res)

        // Send confirmation SMS
        client
          .get(
            `http://164.52.195.161/API/SendMsg.aspx?uname=20191618&pass=U5JM1G99&send=PLATII&dest=+91${alloyWarranty.mobile_no}&msg=Thank you for buying Plati Wheels. Your warranty is registered with us&priority=1`
          )
          .then(res => {
            console.log('SMS confirmation sent:', res)
          })
          .catch(err => {
            console.log('SMS confirmation error:', err)
          })

        message.success('OTP Verified Successfully')

        // Show success message for 3 seconds before reloading
        setTimeout(() => {
          message.success('Registration completed successfully!')
          window.location.reload()
        }, 3000)
      })
      .catch(err => {
        console.error('OTP verification error:', err)
        message.error('OTP Verification Failed. Please try again.')
      })
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className='step-content'>
            <div className='step-header'>
              <UserOutlined className='step-icon' />
              <Title level={3} className='step-title'>
                Customer Information
              </Title>
              <Text className='step-description'>
                Enter customer details for warranty registration
              </Text>
            </div>

            <div className='form-group'>
              <label className='form-label'>
                <Text strong>Customer Name</Text>
                <Text type='danger'> *</Text>
              </label>
              <Input
                size='large'
                placeholder='Enter full name'
                value={alloyWarranty.customer_name}
                onChange={e =>
                  setAlloyWarranty(prev => ({
                    ...prev,
                    customer_name: e.target.value
                  }))
                }
                className='form-input'
              />
            </div>

            <div className='form-group'>
              <label className='form-label'>
                <Text strong>Mobile Number</Text>
                <Text type='danger'> *</Text>
              </label>
              <Input
                size='large'
                placeholder='Enter 10-digit mobile number'
                value={alloyWarranty.mobile_no}
                onChange={e =>
                  setAlloyWarranty(prev => ({
                    ...prev,
                    mobile_no: e.target.value
                  }))
                }
                maxLength={10}
                className='form-input'
              />
            </div>
          </div>
        )

      case 1:
        return (
          <div className='step-content'>
            <div className='step-header'>
              <IdcardOutlined className='step-icon' />
              <Title level={3} className='step-title'>
                Warranty Card Details
              </Title>
              <Text className='step-description'>
                Provide warranty card information
              </Text>
            </div>

            <div className='form-group'>
              <label className='form-label'>
                <Text strong>Warranty Card Number</Text>
                <Text type='danger'> *</Text>
              </label>
              <Input
                size='large'
                placeholder='Enter warranty card number'
                value={alloyWarranty.warranty_card_no}
                onChange={e =>
                  setAlloyWarranty(prev => ({
                    ...prev,
                    warranty_card_no: e.target.value
                  }))
                }
                className='form-input'
              />
            </div>

            <div className='form-group'>
              <label className='form-label'>
                <Text strong>Date of Purchase</Text>
                <Text type='danger'> *</Text>
              </label>
              <Input
                size='large'
                type='date'
                placeholder='Select purchase date'
                value={alloyWarranty.dop}
                onChange={e =>
                  setAlloyWarranty(prev => ({
                    ...prev,
                    dop: e.target.value
                  }))
                }
                className='form-input'
              />
            </div>

            <div className='form-group'>
              <label className='form-label'>
                <Text strong>Amount (Optional)</Text>
              </label>
              <InputNumber
                size='large'
                placeholder='Enter amount'
                value={alloyWarranty.amount}
                onChange={value =>
                  setAlloyWarranty(prev => ({ ...prev, amount: value }))
                }
                className='form-input'
                style={{ width: '100%' }}
                min={0}
                formatter={value =>
                  `₹ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
                }
                parser={value => value.replace(/₹\s?|(,*)/g, '')}
              />
            </div>
          </div>
        )

      case 2:
        return (
          <div className='step-content'>
            <div className='step-header'>
              <SettingOutlined className='step-icon' />
              <Title level={3} className='step-title'>
                Alloy Wheel Specifications
              </Title>
              <Text className='step-description'>
                Select your alloy wheel details
              </Text>
            </div>

            <div className='form-group'>
              <label className='form-label'>
                <Text strong>Alloy Model</Text>
                <Text type='danger'> *</Text>
              </label>
              <CustomSelect
                size='large'
                list={alloys}
                placeholder='Select alloy model'
                name='modalName'
                value={alloyModal}
                onChange={setAlloyModal}
                className='form-select'
              />
            </div>

            <Row gutter={[8, 0]}>
              <Col xs={24} sm={12}>
                <div className='form-group'>
                  <label className='form-label'>
                    <Text strong>Size (Inches)</Text>
                    <Text type='danger'> *</Text>
                  </label>
                  <CustomSelect
                    size='large'
                    list={inches}
                    placeholder='Select size'
                    name='inches'
                    value={alloyInches}
                    onChange={setAlloyInches}
                    className='form-select'
                  />
                </div>
              </Col>
              <Col xs={24} sm={12}>
                <div className='form-group'>
                  <label className='form-label'>
                    <Text strong>PCD</Text>
                    <Text type='danger'> *</Text>
                  </label>
                  <CustomSelect
                    size='large'
                    list={pcds}
                    placeholder='Select PCD'
                    name='pcd'
                    value={alloyPcd}
                    onChange={setAlloyPcd}
                    className='form-select'
                  />
                </div>
              </Col>
            </Row>

            <Row gutter={[8, 0]}>
              <Col xs={24} sm={12}>
                <div className='form-group'>
                  <label className='form-label'>
                    <Text strong>Number of Holes</Text>
                    <Text type='danger'> *</Text>
                  </label>
                  <CustomSelect
                    size='large'
                    list={holes}
                    placeholder='Select holes'
                    name='holes'
                    value={alloyHoles}
                    onChange={setAlloyHoles}
                    className='form-select'
                  />
                </div>
              </Col>
              <Col xs={24} sm={12}>
                <div className='form-group'>
                  <label className='form-label'>
                    <Text strong>Finish</Text>
                    <Text type='danger'> *</Text>
                  </label>
                  <CustomSelect
                    size='large'
                    list={finishes}
                    placeholder='Select finish'
                    name='finish'
                    value={alloyFinish}
                    onChange={setAlloyFinish}
                    className='form-select'
                  />
                </div>
              </Col>
            </Row>

            <div className='form-group'>
              <label className='form-label'>
                <Text strong>Number of Alloys</Text>
              </label>
              <InputNumber
                size='large'
                value={alloyWarranty.no_of_alloys}
                onChange={value =>
                  setAlloyWarranty(prev => ({ ...prev, no_of_alloys: value }))
                }
                min={1}
                max={10}
                className='form-input'
                style={{ width: '100%' }}
              />
            </div>
          </div>
        )

      case 3:
        return (
          <div className='step-content'>
            <div className='step-header'>
              <CarOutlined className='step-icon' />
              <Title level={3} className='step-title'>
                Vehicle Information
              </Title>
              <Text className='step-description'>
                Enter your vehicle details
              </Text>
            </div>

            <div className='form-group'>
              <label className='form-label'>
                <Text strong>Vehicle Number</Text>
                <Text type='danger'> *</Text>
              </label>
              <Input
                size='large'
                placeholder='e.g., KA01AB1234'
                value={alloyWarranty.vehicle_no}
                onChange={e =>
                  setAlloyWarranty(prev => ({
                    ...prev,
                    vehicle_no: e.target.value.toUpperCase()
                  }))
                }
                className='form-input'
              />
            </div>

            <div className='form-group'>
              <label className='form-label'>
                <Text strong>Vehicle Model</Text>
                <Text type='danger'> *</Text>
              </label>
              <Input
                size='large'
                placeholder='e.g., Mahindra Thar, Hyundai Creta'
                value={alloyWarranty.vehicle_model}
                onChange={e =>
                  setAlloyWarranty(prev => ({
                    ...prev,
                    vehicle_model: e.target.value
                  }))
                }
                className='form-input'
              />
            </div>
          </div>
        )

      case 4:
        return (
          <div className='step-content'>
            <div className='step-header'>
              <CheckCircleOutlined className='step-icon' />
              <Title level={3} className='step-title'>
                Review & Submit
              </Title>
              <Text className='step-description'>
                Please review your information before submitting
              </Text>
            </div>

            <div className='review-section'>
              <div className='review-card'>
                <Title level={5}>Customer Information</Title>
                <div className='review-item'>
                  <Text type='secondary'>Name:</Text>
                  <Text strong>{alloyWarranty.customer_name}</Text>
                </div>
                <div className='review-item'>
                  <Text type='secondary'>Mobile:</Text>
                  <Text strong>{alloyWarranty.mobile_no}</Text>
                </div>
              </div>

              <div className='review-card'>
                <Title level={5}>Warranty Details</Title>
                <div className='review-item'>
                  <Text type='secondary'>Card Number:</Text>
                  <Text strong>{alloyWarranty.warranty_card_no}</Text>
                </div>
                <div className='review-item'>
                  <Text type='secondary'>Date of Purchase:</Text>
                  <Text strong>{alloyWarranty.dop}</Text>
                </div>
                {alloyWarranty.amount && (
                  <div className='review-item'>
                    <Text type='secondary'>Amount:</Text>
                    <Text strong>₹{alloyWarranty.amount}</Text>
                  </div>
                )}
              </div>

              <div className='review-card'>
                <Title level={5}>Alloy Specifications</Title>
                <div className='review-item'>
                  <Text type='secondary'>Model:</Text>
                  <Text strong>
                    {alloys.find(a => a.id == alloyModal)?.modalName ||
                      alloyModal}
                  </Text>
                </div>
                <div className='review-item'>
                  <Text type='secondary'>Size:</Text>
                  <Text strong>
                    {inches.find(i => i.id == alloyInches)?.inches ||
                      alloyInches}
                    "
                  </Text>
                </div>
                <div className='review-item'>
                  <Text type='secondary'>PCD:</Text>
                  <Text strong>
                    {pcds.find(p => p.id == alloyPcd)?.pcd || alloyPcd}
                  </Text>
                </div>
                <div className='review-item'>
                  <Text type='secondary'>Holes:</Text>
                  <Text strong>
                    {holes.find(h => h.id == alloyHoles)?.holes || alloyHoles}
                  </Text>
                </div>
                <div className='review-item'>
                  <Text type='secondary'>Finish:</Text>
                  <Text strong>
                    {finishes.find(f => f.id == alloyFinish)?.finish ||
                      alloyFinish}
                  </Text>
                </div>
                <div className='review-item'>
                  <Text type='secondary'>Quantity:</Text>
                  <Text strong>{alloyWarranty.no_of_alloys}</Text>
                </div>
              </div>

              <div className='review-card'>
                <Title level={5}>Vehicle Information</Title>
                <div className='review-item'>
                  <Text type='secondary'>Number:</Text>
                  <Text strong>{alloyWarranty.vehicle_no}</Text>
                </div>
                <div className='review-item'>
                  <Text type='secondary'>Model:</Text>
                  <Text strong>{alloyWarranty.vehicle_model}</Text>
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
    <div className='otp-section'>
      <div className='success-header'>
        <div className='success-icon'>
          <CheckCircleOutlined />
        </div>
        <Title level={3}>Registration Complete!</Title>
        <Text className='success-description'>
          Please verify with OTP to activate your warranty
        </Text>
      </div>

      {alloyWarranty.otp === '' ? (
        <div className='otp-actions'>
          <Button
            type='primary'
            size='large'
            onClick={generateOtp}
            loading={loading}
            className='full-width-btn'
          >
            Send OTP to {alloyWarranty.mobile_no}
          </Button>
        </div>
      ) : (
        <div className='otp-verification'>
          <div className='form-group'>
            <label className='form-label'>
              <Text strong>Enter OTP</Text>
            </label>
            <Input
              size='large'
              placeholder='Enter 6-digit OTP'
              value={alloyWarranty.userOtp}
              onChange={e =>
                setAlloyWarranty(prev => ({ ...prev, userOtp: e.target.value }))
              }
              maxLength={6}
              className='form-input'
            />
          </div>

          <div className='otp-actions'>
            <Button
              type='primary'
              size='large'
              onClick={verifyOtp}
              loading={loading}
              className='full-width-btn'
            >
              Verify & Activate Warranty
            </Button>

            <Button
              type='link'
              onClick={generateOtp}
              loading={loading}
              className='resend-btn'
            >
              Resend OTP
            </Button>
          </div>
        </div>
      )}
    </div>
  )

  return (
    <div className='warranty-registration'>
      {/* Header with Plati Logo */}
      <header className='app-header'>
        <div className='header-content'>
          <div className='logo-section'>
            <img
              src='/api/placeholder/120/40'
              alt='PLATI India'
              className='logo'
              onError={e => {
                e.target.src =
                  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIwIiBoZWlnaHQ9IjQwIiB2aWV3Qm94PSIwIDAgMTIwIDQwIiBmaWxsPSJub25lIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgo8cmVjdCB3aWR0aD0iMTIwIiBoZWlnaHQ9IjQwIiBmaWxsPSIjMUYyOTM3Ii8+Cjx0ZXh0IHg9IjYwIiB5PSIyNSIgZm9udC1mYW1pbHk9IkFyaWFsLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjE4IiBmb250LXdlaWdodD0iYm9sZCIgZmlsbD0iI0ZGRkZGRiIgdGV4dC1hbmNob3I9Im1pZGRsZSI+UExBVEk8L3RleHQ+Cjx0ZXh0IHg9IjYwIiB5PSIzNCIgZm9udC1mYW1pbHk9IkFyaWFsLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjgiIGZpbGw9IiNGRkZGRkYiIHRleHQtYW5jaG9yPSJtaWRkbGUiPklOREU8L3RleHQ+Cjwvc3ZnPgo='
              }}
            />
          </div>
          {isAuthenticated && dealerInfo && (
            <div className='dealer-info'>
              <Avatar icon={<UserOutlined />} />
              <div className='dealer-details'>
                <Text strong className='dealer-name'>
                  {dealerInfo.dealerName}
                </Text>
                <Text className='dealer-contact'>{dealerInfo.mobile}</Text>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className='hero-section'>
        <div className='hero-content'>
          <div className='hero-icon'>
            <SafetyOutlined />
          </div>
          <Title level={2} className='hero-title'>
            Alloy Wheel Warranty Registration
          </Title>
          <Text className='hero-subtitle'>
            Secure your investment with our comprehensive warranty coverage
          </Text>
          <div className='hero-features'>
            <div className='feature-item'>
              <CheckCircleOutlined className='feature-icon' />
              <Text>1 Year Warranty</Text>
            </div>
            <div className='feature-item'>
              <CheckCircleOutlined className='feature-icon' />
              <Text>Quality Assured</Text>
            </div>
            <div className='feature-item'>
              <CheckCircleOutlined className='feature-icon' />
              <Text>Easy Claims</Text>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className='main-content'>
        <div className='container'>
          {!checkOtp ? (
            <>
              {/* Form Content */}
              <div className='form-container'>
                <Card className='form-card'>{renderStepContent()}</Card>

                {/* Navigation Buttons */}
                <div className='form-actions'>
                  {currentStep > 0 && (
                    <Button
                      size='large'
                      onClick={prevStep}
                      className='back-btn'
                    >
                      <ArrowLeftOutlined /> Back
                    </Button>
                  )}

                  {currentStep < steps.length - 1 ? (
                    <Button
                      type='primary'
                      size='large'
                      onClick={nextStep}
                      className='next-btn'
                    >
                      Continue <ArrowRightOutlined />
                    </Button>
                  ) : (
                    <Button
                      type='primary'
                      size='large'
                      onClick={handleSubmit}
                      loading={loading}
                      className='submit-btn'
                    >
                      Submit Registration
                    </Button>
                  )}
                </div>
              </div>
            </>
          ) : (
            <Card className='otp-card'>{renderOtpVerification()}</Card>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className='app-footer'>
        <div className='footer-content'>
          <div className='footer-section'>
            <Title level={5} className='footer-title'>
              PLATI India
            </Title>
            <Text className='footer-text'>
              Best Alloy Wheels Brand in India
            </Text>
          </div>
          <div className='footer-section'>
            <div className='contact-item'>
              <PhoneOutlined className='contact-icon' />
              <Text>+91-99157-04380</Text>
            </div>
            <div className='contact-item'>
              <MailOutlined className='contact-icon' />
              <Text>sales@platiindia.com</Text>
            </div>
          </div>
        </div>
        <Divider className='footer-divider' />
        <div className='footer-bottom'>
          <Text className='copyright'>
            © 2025 Plati India. All Rights Reserved.
          </Text>
        </div>
      </footer>
    </div>
  )
}

export default AlloyRegistration
