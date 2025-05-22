import {
  LoadingOutlined,
  PlusOutlined,
  CheckCircleOutlined,
  InfoCircleOutlined,
  ArrowLeftOutlined,
  ArrowRightOutlined,
  UserOutlined,
  PhoneOutlined,
  MailOutlined,
  CalendarOutlined,
  IdcardOutlined,
  BankOutlined,
  CarOutlined
} from '@ant-design/icons'
import {
  DatePicker,
  Divider,
  Form,
  Upload,
  message,
  Card,
  Row,
  Col,
  Button,
  Input,
  Typography,
  Space,
  Avatar,
  Tooltip,
  Steps
} from 'antd'
import axios from 'axios'
import moment from 'moment'
import React, { useEffect, useState } from 'react'
import { client } from '../../Core/client'
import CustomSelect from '../../Core/common/CustomSelect'

const { Title, Text, Paragraph } = Typography
const { Step } = Steps

const getBase64 = (img, callback) => {
  const reader = new FileReader()
  reader.addEventListener('load', () => callback(reader.result))
  reader.readAsDataURL(img)
}

const beforeUpload = file => {
  const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png'

  if (!isJpgOrPng) {
    message.error('You can only upload JPG/PNG file!')
  }

  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isLt2M) {
    message.error('Image must smaller than 2MB!')
  }

  return isJpgOrPng && isLt2M
}

const AlloyRegistration = () => {
  const [alloys, setAlloys] = React.useState([])
  const [sizes, setSizes] = React.useState([])
  const [pcds, setPcds] = React.useState([])
  const [holes, setHoles] = React.useState([])
  const [finish, setFinish] = React.useState([])
  const [alloyWarranty, setAlloyWarranty] = React.useState({
    dop: '',
    customer_name: '',
    warranty_card_no: null,
    mobile_no: null,
    inches_id: null,
    pcd_id: null,
    holes_id: null,
    finish_id: null,
    alloy_model: null,
    no_of_alloys: null,
    vehicle_no: null,
    vehicle_modal: null,
    warranty_card_image: null,
    dealer_id: null,
    customer_email: null,
    otp: ''
  })
  const [alloyModal, setAlloyModal] = React.useState(null)
  const [brands, setBrands] = React.useState([])
  const [addAlloy, setAddAlloy] = React.useState(false)
  const [addSize, setAddSize] = React.useState(false)
  const [addPcd, setAddPcd] = React.useState(false)
  const [addHole, setAddHole] = React.useState(false)
  const [addFinish, setAddFinish] = React.useState(false)
  const [alloySize, setAlloySize] = React.useState(null)
  const [dealers, setDealers] = React.useState(null)
  const [selectedDealer, setSelectedDealer] = React.useState(null)
  const [pcd, setPcd] = React.useState(null)
  const [selectedHole, setSelectedHole] = React.useState(null)
  const [selectedFinish, setSelectedFinish] = React.useState(null)
  const [loading, setLoading] = React.useState(false)
  const [imageUrl, setImageUrl] = React.useState()
  const [checkOtp, setCheckOtp] = React.useState(false)
  const [id, setId] = React.useState(null)

  // Add Alloy States
  const [alloyBrand, setAlloyBrand] = React.useState(null)
  const [alloyModalName, setAlloyModalName] = React.useState(null)

  // Add Size States
  const [inches, setInches] = React.useState(null)

  // Add PCD States
  const [pcdName, setPcdName] = React.useState(null)

  // Add Hole States
  const [holeName, setHoleName] = React.useState(null)

  // Add Finish States
  const [finishName, setFinishName] = React.useState(null)

  const [currentStep, setCurrentStep] = useState(0)

  // When alloyWarranty changes, update the individual select values to ensure persistence
  React.useEffect(() => {
    // Sync the select values with alloyWarranty when it changes
    if (alloyWarranty.dealer_id) setSelectedDealer(alloyWarranty.dealer_id)
    if (alloyWarranty.alloy_model) setAlloyModal(alloyWarranty.alloy_model)
    if (alloyWarranty.inches_id) setAlloySize(alloyWarranty.inches_id)
    if (alloyWarranty.pcd_id) setPcd(alloyWarranty.pcd_id)
    if (alloyWarranty.holes_id) setSelectedHole(alloyWarranty.holes_id)
    if (alloyWarranty.finish_id) setSelectedFinish(alloyWarranty.finish_id)
  }, [alloyWarranty])

  // Add a function to sync the individual select states back to alloyWarranty
  const syncSelectsToAlloyWarranty = () => {
    setAlloyWarranty(prev => ({
      ...prev,
      dealer_id: selectedDealer,
      alloy_model: alloyModal,
      inches_id: alloySize,
      pcd_id: pcd,
      holes_id: selectedHole,
      finish_id: selectedFinish
    }))
  }

  // Call this function when navigating between steps
  const nextStep = () => {
    syncSelectsToAlloyWarranty()
    setCurrentStep(currentStep + 1)
  }

  const prevStep = () => {
    syncSelectsToAlloyWarranty()
    setCurrentStep(currentStep - 1)
  }

  // Function to validate current step before proceeding
  const validateAndProceed = () => {
    // Sync select values to alloyWarranty before validation
    syncSelectsToAlloyWarranty()

    // In a real implementation, validate fields for the current step
    if (currentStep === 0) {
      if (
        !alloyWarranty.customer_name ||
        !alloyWarranty.mobile_no ||
        !alloyWarranty.dop
      ) {
        message.warning('Please complete all required fields in this step.')
        return
      }

      // Validate mobile number is numeric
      if (!/^[0-9]+$/.test(alloyWarranty.mobile_no)) {
        message.error('Mobile number must contain only digits')
        return
      }
    } else if (currentStep === 1) {
      if (!alloyWarranty.warranty_card_no) {
        message.warning('Please complete all required fields in this step.')
        return
      }
    } else if (currentStep === 2) {
      if (!selectedDealer) {
        message.warning('Please select a dealer.')
        return
      }
    } else if (currentStep === 3) {
      if (
        !alloyModal ||
        !alloySize ||
        !pcd ||
        !selectedHole ||
        !selectedFinish ||
        !alloyWarranty.no_of_alloys
      ) {
        message.warning('Please complete all required fields in this step.')
        return
      }
    } else if (currentStep === 4) {
      if (!alloyWarranty.vehicle_no || !alloyWarranty.vehicle_modal) {
        message.warning('Please complete all required fields in this step.')
        return
      }
    }

    // If we're at the final step, register the alloy and show OTP verification
    if (currentStep === 4) {
      postAlloyRegistration()
    } else {
      nextStep()
    }
  }

  const postAlloyRegistration = () => {
    // Sync selects to alloyWarranty first
    syncSelectsToAlloyWarranty()

    console.log('Starting registration process with data:', alloyWarranty)

    const payload = {
      ...alloyWarranty,
      alloy_model: alloyModal,
      inches_id: alloySize,
      pcd_id: pcd,
      holes_id: selectedHole,
      finish_id: selectedFinish,
      dealer_id: selectedDealer
    }

    console.log('Submitting payload:', payload)

    // Validate mobile number is numeric before submission
    if (!/^[0-9]+$/.test(payload.mobile_no)) {
      message.error('Mobile number must contain only digits')
      return
    }

    client
      .post('/alloys/register-alloys', payload)
      .then(res => {
        console.log('Registration successful:', res.data)
        message.success('Alloy Registration Successful')
        setId(res.data.id)
        setCheckOtp(true)
        // Automatically generate OTP after successful registration
        setTimeout(() => {
          generateOtp()
        }, 1000)
      })
      .catch(err => {
        console.error('Registration error:', err)
        let errorMessage = 'Registration failed. Please try again.'

        // Extract meaningful error message from the response if available
        if (err.response && err.response.data && err.response.data.message) {
          if (err.response.data.message.includes('mobile_no')) {
            errorMessage =
              'Please enter a valid mobile number (only digits allowed)'
          } else {
            errorMessage = `Error: ${err.response.data.message}`
          }
        }

        message.error(errorMessage)
      })
  }

  const generateOtp = () => {
    // generate 6 digit otp
    const otp = Math.floor(100000 + Math.random() * 900000).toString()
    console.log('Generated OTP:', otp)

    // For Ant Design v5 Input.OTP, we can set the string directly
    setAlloyWarranty({
      ...alloyWarranty,
      otp
    })

    client
      .post(`/alloys/update-otp`, {
        otp,
        id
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
    if (!alloyWarranty.otp) {
      message.error('Please enter the OTP')
      return
    }

    // Get OTP value - In Ant Design v5, the value might be an array or string
    let otpValue = alloyWarranty.otp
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
      .post(`/alloys/verify-otp`, { id, otp: otpValue })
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

  useEffect(() => {
    // Fetch alloys while preserving selection
    client.get('/alloys').then(res => {
      setAlloys(res.data)
    })

    // Fetch brands while preserving selection
    client.get('/alloys/brands').then(res => {
      setBrands(res.data)
    })

    // Fetch sizes while preserving selection
    client.get('/alloys/sizes').then(res => {
      setSizes(res.data)
    })

    // Fetch PCDs while preserving selection
    client.get('/alloys/pcds').then(res => {
      setPcds(res.data)
    })

    // Fetch holes while preserving selection
    client.get('/alloys/holes').then(res => {
      setHoles(res.data)
    })

    // Fetch finishes while preserving selection
    client.get('/alloys/finishes').then(res => {
      setFinish(res.data)
    })

    // Fetch dealers while preserving selection
    client.get('/master/names').then(res => {
      setDealers(res.data)
    })
  }, [])

  const handleChange = info => {
    if (info.file.status === 'uploading') {
      setLoading(true)
      return
    }

    if (info.file.status === 'done') {
      setAlloyWarranty({
        ...alloyWarranty,
        warranty_card_image: info.file.response[0].fileUrl
      })
      // Get this url from response in real world.
      getBase64(info.file.originFileObj, url => {
        setLoading(false)
        setImageUrl(url)
      })
    }
  }

  const handleAlloyAdd = e => {
    e.preventDefault()
    client
      .post('/alloys/register-modal', {
        brandId: alloyBrand,
        modalName: alloyModalName
      })
      .then(res => {
        message.success('Alloy Modal Added Successfully')
        client.get('/alloys').then(res => {
          setAlloys(res.data)
        })
        setAddAlloy(false)
      })
      .catch(err => {
        console.log(err)
      })
  }

  const handleSizeAdd = e => {
    e.preventDefault()
    client
      .post('/alloys/sizes/add', {
        inches
      })
      .then(res => {
        message.success('Size Added Successfully')
        client.get('/alloys/sizes').then(res => {
          setSizes(res.data)
        })
        setAddSize(false)
      })
      .catch(err => {
        console.log(err)
      })
  }

  const handlePcdAdd = e => {
    e.preventDefault()
    client
      .post('/alloys/pcds/add', {
        pcd: pcdName
      })
      .then(res => {
        message.success('PCD Added Successfully')
        client.get('/alloys/pcds').then(res => {
          setPcds(res.data)
        })
        setAddPcd(false)
      })
      .catch(err => {
        console.log(err)
      })
  }

  const handleHolesAdd = e => {
    e.preventDefault()
    client
      .post('/alloys/holes/add', {
        holes: holeName
      })
      .then(res => {
        message.success('Holes Added Successfully')
        client.get('/alloys/holes').then(res => {
          setHoles(res.data)
        })
        setAddHole(false)
      })
      .catch(err => {
        console.log(err)
      })
  }

  const handleFinishAdd = e => {
    e.preventDefault()
    client
      .post('/alloys/finishes/add', {
        name: finishName
      })
      .then(res => {
        message.success('Finish Added Successfully')
        client.get('/alloys/finishes').then(res => {
          setFinish(res.data)
        })
        setAddFinish(false)
      })
      .catch(err => {
        console.log(err)
      })
  }

  const uploadButton = (
    <div>
      {loading ? <LoadingOutlined /> : <PlusOutlined />}
      <div
        style={{
          marginTop: 8
        }}
      >
        Upload
      </div>
    </div>
  )

  // Render step content based on current step
  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <Card className='' title='Customer Information'>
            <Row gutter={[24, 16]}>
              <Col xs={24} md={24}>
                <Form.Item
                  label={<Text strong>Customer Name</Text>}
                  name='customerName'
                  required={true}
                  rules={[
                    { required: true, message: 'Please input customer name!' }
                  ]}
                >
                  <Input
                    placeholder='Enter Customer Name'
                    value={alloyWarranty.customer_name}
                    defaultValue={alloyWarranty.customer_name}
                    onChange={e =>
                      setAlloyWarranty({
                        ...alloyWarranty,
                        customer_name: e.target.value
                      })
                    }
                    className='border-none'
                  />
                </Form.Item>
              </Col>
              <Col xs={24} md={24}>
                <Form.Item
                  label={<Text strong>Mobile Number</Text>}
                  name='mobileNo'
                  required={true}
                  rules={[
                    { required: true, message: 'Please input mobile number!' },
                    {
                      pattern: /^[0-9]+$/,
                      message: 'Please enter only numbers!'
                    }
                  ]}
                  className='border-none'
                >
                  <Input
                    placeholder='Enter Mobile Number'
                    value={alloyWarranty.mobile_no}
                    defaultValue={alloyWarranty.mobile_no}
                    onChange={e => {
                      // Only allow numeric input
                      const numericValue = e.target.value.replace(/\D/g, '')
                      setAlloyWarranty({
                        ...alloyWarranty,
                        mobile_no: numericValue
                      })
                    }}
                    type='tel'
                    className='border-none'
                    bordered={false}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} md={24}>
                <Form.Item
                  label={<Text strong>Email</Text>}
                  name='customerEmail'
                >
                  <Input
                    placeholder='Enter Customer Email'
                    value={alloyWarranty.customer_email}
                    defaultValue={alloyWarranty.customer_email}
                    onChange={e =>
                      setAlloyWarranty({
                        ...alloyWarranty,
                        customer_email: e.target.value
                      })
                    }
                    bordered={false}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} md={24}>
                <Form.Item
                  label={<Text strong>Date of Purchase</Text>}
                  name='dop'
                  required={true}
                  rules={[{ required: true, message: 'Please select date!' }]}
                >
                  <DatePicker
                    className='w-full'
                    value={alloyWarranty.dop ? moment(alloyWarranty.dop) : null}
                    defaultValue={
                      alloyWarranty.dop ? moment(alloyWarranty.dop) : null
                    }
                    onChange={e =>
                      setAlloyWarranty({
                        ...alloyWarranty,
                        dop: moment(e).format('YYYY-MM-DD')
                      })
                    }
                    placeholder='Select date'
                  />
                </Form.Item>
              </Col>
              <Col xs={24} md={24}>
                <Form.Item
                  label={<Text strong>Dealer</Text>}
                  name='dealer'
                  required={true}
                  rules={[{ required: true, message: 'Please select dealer!' }]}
                >
                  <CustomSelect
                    list={dealers}
                    name='dealer'
                    placeholder='Select Dealer'
                    value={selectedDealer}
                    defaultValue={selectedDealer}
                    onChange={setSelectedDealer}
                  />
                </Form.Item>
              </Col>
              <Col xs={24}>
                <Paragraph className='info-text'>
                  <InfoCircleOutlined className='info-icon' />
                  Select the dealer from whom you purchased the alloy wheels.
                </Paragraph>
              </Col>
            </Row>
          </Card>
        )
      case 1:
        return (
          <Card className='' title='Warranty Card Details'>
            <Row gutter={[24, 16]}>
              <Col xs={24} md={24}>
                <Form.Item
                  label={<Text strong>Warranty Card Number</Text>}
                  name='warrantyCard'
                  required={true}
                  rules={[
                    {
                      required: true,
                      message: 'Please input warranty card number!'
                    }
                  ]}
                >
                  <Input
                    placeholder='Enter Warranty Card Number'
                    value={alloyWarranty.warranty_card_no}
                    defaultValue={alloyWarranty.warranty_card_no}
                    onChange={e =>
                      setAlloyWarranty({
                        ...alloyWarranty,
                        warranty_card_no: e.target.value
                      })
                    }
                    bordered={false}
                    style={{
                      backgroundColor: 'transparent'
                    }}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} md={24}>
                <Form.Item
                  label={<Text strong>Warranty Card Image</Text>}
                  name='cardImage'
                  required={true}
                  rules={[
                    {
                      required: true,
                      message: 'Please upload warranty card image!'
                    }
                  ]}
                >
                  <Upload
                    name='avatar'
                    listType='picture-card'
                    className='warranty-card-uploader'
                    showUploadList={false}
                    action='http://139.59.21.250:4000/v1/upload/storej'
                    beforeUpload={beforeUpload}
                    onChange={handleChange}
                  >
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt='avatar'
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          borderRadius: '8px'
                        }}
                      />
                    ) : (
                      uploadButton
                    )}
                  </Upload>
                </Form.Item>
              </Col>
            </Row>
          </Card>
        )
      case 2:
        return (
          <Card className='step-card' title='Alloy Wheel Details'>
            <Row gutter={[24, 16]}>
              <Col xs={24} md={24}>
                <Form.Item
                  label={<Text strong>Alloy Model</Text>}
                  name='alloy-model'
                  required={true}
                  rules={[
                    { required: true, message: 'Please select alloy model!' }
                  ]}
                >
                  <div className='flex items-center space-x-2'>
                    <CustomSelect
                      list={alloys}
                      placeholder='Select Alloy Model'
                      name='modalName'
                      value={alloyModal}
                      defaultValue={alloyModal}
                      onChange={setAlloyModal}
                      className='flex-1'
                    />
                    {/* <Tooltip title='Add New Alloy Model'>
                      <Button
                        type='primary'
                        icon={<PlusOutlined />}
                          onClick={() => setAddAlloy(!addAlloy)}
                      />
                    </Tooltip> */}
                  </div>
                </Form.Item>
              </Col>
              <Col xs={24} md={24}>
                <Form.Item
                  label={<Text strong>Size</Text>}
                  name='size'
                  required={true}
                  rules={[{ required: true, message: 'Please select size!' }]}
                >
                  <div className='flex items-center space-x-2'>
                    <CustomSelect
                      list={sizes}
                      placeholder='Select Size'
                      name='inches'
                      value={alloySize}
                      defaultValue={alloySize}
                      onChange={setAlloySize}
                      className='flex-1'
                    />
                    {/* <Tooltip title='Add New Size'>
                      <Button
                        type='primary'
                        icon={<PlusOutlined />}
                        onClick={() => setAddSize(!addSize)}
                      />
                    </Tooltip> */}
                  </div>
                </Form.Item>
              </Col>
              <Col xs={24} md={24}>
                <Form.Item
                  label={<Text strong>PCD</Text>}
                  name='pcd'
                  required={true}
                  rules={[{ required: true, message: 'Please select PCD!' }]}
                >
                  <div className='flex items-center space-x-2'>
                    <CustomSelect
                      list={pcds}
                      placeholder='Select PCD'
                      name='pcd'
                      value={pcd}
                      defaultValue={pcd}
                      onChange={setPcd}
                      className='flex-1'
                    />
                    {/* <Tooltip title='Add New PCD'>
                      <Button
                        type='primary'
                        icon={<PlusOutlined />}
                        onClick={() => setAddPcd(!addPcd)}
                      />
                    </Tooltip> */}
                  </div>
                </Form.Item>
              </Col>
              <Col xs={24} md={24}>
                <Form.Item
                  label={<Text strong>Holes</Text>}
                  name='holes'
                  required={true}
                  rules={[{ required: true, message: 'Please select holes!' }]}
                >
                  <div className='flex items-center space-x-2'>
                    <CustomSelect
                      list={holes}
                      placeholder='Select Holes'
                      name='holes'
                      value={selectedHole}
                      defaultValue={selectedHole}
                      onChange={setSelectedHole}
                      className='flex-1'
                    />
                    {/* <Tooltip title='Add New Holes'>
                      <Button
                        type='primary'
                        icon={<PlusOutlined />}
                        onClick={() => setAddHole(!addHole)}
                      />
                    </Tooltip> */}
                  </div>
                </Form.Item>
              </Col>
              <Col xs={24} md={24}>
                <Form.Item
                  label={<Text strong>Finish</Text>}
                  name='finish'
                  required={true}
                  rules={[{ required: true, message: 'Please select finish!' }]}
                >
                  <div className='flex items-center space-x-2'>
                    <CustomSelect
                      list={finish}
                      placeholder='Select Finish'
                      name='finish'
                      value={selectedFinish}
                      defaultValue={selectedFinish}
                      onChange={setSelectedFinish}
                      className='flex-1'
                    />
                    {/* <Tooltip title='Add New Finish'>
                      <Button
                        type='primary'
                        icon={<PlusOutlined />}
                        onClick={() => setAddFinish(!addFinish)}
                      />
                    </Tooltip> */}
                  </div>
                </Form.Item>
              </Col>
              <Col xs={24} md={24}>
                <Form.Item
                  label={<Text strong>Number of Alloys</Text>}
                  name='noOfAlloys'
                  required={true}
                  rules={[
                    {
                      required: true,
                      message: 'Please input number of alloys!'
                    }
                  ]}
                >
                  <Input
                    placeholder='Enter Number of Alloys'
                    value={alloyWarranty.no_of_alloys}
                    defaultValue={alloyWarranty.no_of_alloys}
                    onChange={e =>
                      setAlloyWarranty({
                        ...alloyWarranty,
                        no_of_alloys: e.target.value
                      })
                    }
                    bordered={false}
                  />
                </Form.Item>
              </Col>
            </Row>

            {/* Add modals appear as needed */}
            {addAlloy && renderAddAlloyModal()}
            {addSize && renderAddSizeModal()}
            {addPcd && renderAddPcdModal()}
            {addHole && renderAddHoleModal()}
            {addFinish && renderAddFinishModal()}
          </Card>
        )
      case 3:
        return (
          <Card className='step-card' title='Vehicle Details'>
            <Row gutter={[24, 16]}>
              <Col xs={24} md={24}>
                <Form.Item
                  label={<Text strong>Vehicle Number</Text>}
                  name='vehicleNumber'
                  rules={[
                    {
                      required: true,
                      message: 'Please input vehicle number!'
                    }
                  ]}
                >
                  <Input
                    placeholder='Enter Vehicle Number'
                    value={alloyWarranty.vehicle_no}
                    defaultValue={alloyWarranty.vehicle_no}
                    onChange={e =>
                      setAlloyWarranty({
                        ...alloyWarranty,
                        vehicle_no: e.target.value
                      })
                    }
                    bordered={false}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} md={24}>
                <Form.Item
                  label={<Text strong>Vehicle Model</Text>}
                  name='vehicleModel'
                  rules={[
                    {
                      required: true,
                      message: 'Please input vehicle model!'
                    }
                  ]}
                >
                  <Input
                    placeholder='Enter Vehicle Model'
                    value={alloyWarranty.vehicle_modal}
                    defaultValue={alloyWarranty.vehicle_modal}
                    onChange={e =>
                      setAlloyWarranty({
                        ...alloyWarranty,
                        vehicle_modal: e.target.value
                      })
                    }
                    bordered={false}
                  />
                </Form.Item>
              </Col>
            </Row>
          </Card>
        )
      case 4:
        // Review and submit step
        return (
          <Card
            className='step-card'
            title={<Title level={3}>Review & Submit</Title>}
          >
            <div className='review-summary'>
              <Divider orientation='left'>
                <Title level={4}>Customer Information</Title>
              </Divider>
              <Row gutter={[24, 24]}>
                <Col xs={24} sm={12} md={8}>
                  <div className='info-item'>
                    <Text type='secondary'>Customer Name</Text>
                    <Text strong className='info-value'>
                      {alloyWarranty.customer_name || '—'}
                    </Text>
                  </div>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <div className='info-item'>
                    <Text type='secondary'>Mobile Number</Text>
                    <Text strong className='info-value'>
                      {alloyWarranty.mobile_no || '—'}
                    </Text>
                  </div>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <div className='info-item'>
                    <Text type='secondary'>Email</Text>
                    <Text strong className='info-value'>
                      {alloyWarranty.customer_email || 'Not provided'}
                    </Text>
                  </div>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <div className='info-item'>
                    <Text type='secondary'>Date of Purchase</Text>
                    <Text strong className='info-value'>
                      {alloyWarranty.dop || '—'}
                    </Text>
                  </div>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <div className='info-item'>
                    <Text type='secondary'>Dealer</Text>
                    <Text strong className='info-value'>
                      {dealers?.find(d => d.id === selectedDealer)?.name ||
                        'Not selected'}
                    </Text>
                  </div>
                </Col>
              </Row>

              <Divider orientation='left'>
                <Title level={4}>Warranty Card Details</Title>
              </Divider>
              <Row gutter={[24, 24]}>
                <Col xs={24} sm={12}>
                  <div className='info-item'>
                    <Text type='secondary'>Warranty Card Number</Text>
                    <Text strong className='info-value'>
                      {alloyWarranty.warranty_card_no || '—'}
                    </Text>
                  </div>
                </Col>
                <Col xs={24} sm={12}>
                  <div className='info-item'>
                    <Text type='secondary'>Warranty Card Image</Text>
                    <Text strong className='info-value'>
                      {alloyWarranty.warranty_card_image
                        ? 'Uploaded'
                        : 'Not uploaded'}
                    </Text>
                  </div>
                </Col>
              </Row>

              <Divider orientation='left'>
                <Title level={4}>Alloy Wheel Details</Title>
              </Divider>
              <Row gutter={[24, 24]}>
                <Col xs={24} sm={12} md={8}>
                  <div className='info-item'>
                    <Text type='secondary'>Alloy Model</Text>
                    <Text strong className='info-value'>
                      {alloys?.find(a => a.id === alloyModal)?.modalName ||
                        'Not selected'}
                    </Text>
                  </div>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <div className='info-item'>
                    <Text type='secondary'>Size</Text>
                    <Text strong className='info-value'>
                      {sizes?.find(s => s.id === alloySize)?.inches ||
                        'Not selected'}
                    </Text>
                  </div>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <div className='info-item'>
                    <Text type='secondary'>PCD</Text>
                    <Text strong className='info-value'>
                      {pcds?.find(p => p.id === pcd)?.pcd || 'Not selected'}
                    </Text>
                  </div>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <div className='info-item'>
                    <Text type='secondary'>Holes</Text>
                    <Text strong className='info-value'>
                      {holes?.find(h => h.id === selectedHole)?.holes ||
                        'Not selected'}
                    </Text>
                  </div>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <div className='info-item'>
                    <Text type='secondary'>Finish</Text>
                    <Text strong className='info-value'>
                      {finish?.find(f => f.id === selectedFinish)?.finish ||
                        'Not selected'}
                    </Text>
                  </div>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <div className='info-item'>
                    <Text type='secondary'>Number of Alloys</Text>
                    <Text strong className='info-value'>
                      {alloyWarranty.no_of_alloys || '—'}
                    </Text>
                  </div>
                </Col>
              </Row>

              <Divider orientation='left'>
                <Title level={4}>Vehicle Details</Title>
              </Divider>
              <Row gutter={[24, 24]}>
                <Col xs={24} sm={12}>
                  <div className='info-item'>
                    <Text type='secondary'>Vehicle Number</Text>
                    <Text strong className='info-value'>
                      {alloyWarranty.vehicle_no || '—'}
                    </Text>
                  </div>
                </Col>
                <Col xs={24} sm={12}>
                  <div className='info-item'>
                    <Text type='secondary'>Vehicle Model</Text>
                    <Text strong className='info-value'>
                      {alloyWarranty.vehicle_modal || '—'}
                    </Text>
                  </div>
                </Col>
              </Row>

              <div className='text-center mt-8 review-notice-container'>
                <Paragraph className='review-notice'>
                  <InfoCircleOutlined className='mr-2' />
                  Please review your information carefully before submitting.
                </Paragraph>
              </div>
            </div>
          </Card>
        )
      default:
        return null
    }
  }

  // Add modals rendering functions
  const renderAddAlloyModal = () => (
    <Card className='add-modal-card'>
      <Title level={4}>Add New Alloy</Title>
      <Row gutter={[24, 16]}>
        <Col xs={24} md={12}>
          <Form.Item
            label={<Text strong>Select Brand</Text>}
            name='alloy-brand'
            rules={[{ required: true, message: 'Please select brand!' }]}
          >
            <CustomSelect
              list={brands}
              placeholder='Select Brand'
              name='brandName'
              onChange={setAlloyBrand}
            />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item
            label={<Text strong>Model Name</Text>}
            name='modal-name'
            rules={[{ required: true, message: 'Please input model name!' }]}
          >
            <Input
              placeholder='Enter Alloy Model Name'
              value={alloyModalName}
              onChange={e => setAlloyModalName(e.target.value)}
            />
          </Form.Item>
        </Col>
        <Col xs={24}>
          <div className='flex justify-end space-x-3'>
            <Button onClick={() => setAddAlloy(false)}>Cancel</Button>
            <Button type='primary' onClick={handleAlloyAdd}>
              Add Alloy
            </Button>
          </div>
        </Col>
      </Row>
    </Card>
  )

  const renderAddSizeModal = () => (
    <Card className='add-modal-card'>
      <Title level={4}>Add New Size</Title>
      <Row gutter={[24, 16]}>
        <Col xs={24} md={12}>
          <Form.Item
            label={<Text strong>Size (Inches)</Text>}
            name='add-size'
            rules={[{ required: true, message: 'Please input size!' }]}
          >
            <Input
              placeholder='Enter Size in Inches'
              value={inches}
              onChange={e => setInches(e.target.value)}
            />
          </Form.Item>
        </Col>
        <Col xs={24}>
          <div className='flex justify-end space-x-3'>
            <Button onClick={() => setAddSize(false)}>Cancel</Button>
            <Button type='primary' onClick={handleSizeAdd}>
              Add Size
            </Button>
          </div>
        </Col>
      </Row>
    </Card>
  )

  const renderAddPcdModal = () => (
    <Card className='add-modal-card'>
      <Title level={4}>Add New PCD</Title>
      <Row gutter={[24, 16]}>
        <Col xs={24} md={12}>
          <Form.Item
            label={<Text strong>PCD</Text>}
            name='add-pcd'
            rules={[{ required: true, message: 'Please input PCD!' }]}
          >
            <Input
              placeholder='Enter PCD'
              value={pcdName}
              onChange={e => setPcdName(e.target.value)}
            />
          </Form.Item>
        </Col>
        <Col xs={24}>
          <div className='flex justify-end space-x-3'>
            <Button onClick={() => setAddPcd(false)}>Cancel</Button>
            <Button type='primary' onClick={handlePcdAdd}>
              Add PCD
            </Button>
          </div>
        </Col>
      </Row>
    </Card>
  )

  const renderAddHoleModal = () => (
    <Card className='add-modal-card'>
      <Title level={4}>Add New Holes</Title>
      <Row gutter={[24, 16]}>
        <Col xs={24} md={12}>
          <Form.Item
            label={<Text strong>Holes</Text>}
            name='add-holes'
            rules={[{ required: true, message: 'Please input holes!' }]}
          >
            <Input
              placeholder='Enter Holes'
              value={holeName}
              onChange={e => setHoleName(e.target.value)}
            />
          </Form.Item>
        </Col>
        <Col xs={24}>
          <div className='flex justify-end space-x-3'>
            <Button onClick={() => setAddHole(false)}>Cancel</Button>
            <Button type='primary' onClick={handleHolesAdd}>
              Add Holes
            </Button>
          </div>
        </Col>
      </Row>
    </Card>
  )

  const renderAddFinishModal = () => (
    <Card className='add-modal-card'>
      <Title level={4}>Add New Finish</Title>
      <Row gutter={[24, 16]}>
        <Col xs={24} md={12}>
          <Form.Item
            label={<Text strong>Finish</Text>}
            name='add-finish'
            rules={[{ required: true, message: 'Please input finish!' }]}
          >
            <Input
              placeholder='Enter Finish'
              value={finishName}
              onChange={e => setFinishName(e.target.value)}
            />
          </Form.Item>
        </Col>
        <Col xs={24}>
          <div className='flex justify-end space-x-3'>
            <Button onClick={() => setAddFinish(false)}>Cancel</Button>
            <Button type='primary' onClick={handleFinishAdd}>
              Add Finish
            </Button>
          </div>
        </Col>
      </Row>
    </Card>
  )

  // OTP verification section
  const renderOtpVerification = () => (
    <Card className=''>
      <div className='text-center mb-6'>
        <CheckCircleOutlined className='success-icon' />
        <Title level={3} className='mt-3'>
          Registration Complete
        </Title>
        <Text className='text-lg'>
          Please verify with OTP to activate your warranty
        </Text>
      </div>

      {alloyWarranty.otp === '' && (
        <div className='flex justify-center mb-6'>
          <Button
            type='primary'
            onClick={generateOtp}
            size='large'
            className='generate-otp-btn'
          >
            Generate OTP
          </Button>
        </div>
      )}

      <Form.Item
        label={<Text strong>OTP Verification</Text>}
        name='Otp'
        rules={[{ required: true, message: 'Please input the OTP!' }]}
      >
        <Input.OTP
          length={6}
          value={alloyWarranty.otp}
          onChange={value => {
            console.log('OTP onChange:', value)
            setAlloyWarranty({
              ...alloyWarranty,
              otp: value
            })
          }}
          size='large'
          className='otp-input'
          placeholder='******'
          autoFocus
        />
      </Form.Item>

      <div className='flex justify-center mt-5'>
        <Button
          type='primary'
          onClick={verifyOtp}
          size='large'
          className='verify-otp-btn'
        >
          Verify OTP
        </Button>
      </div>
    </Card>
  )

  return (
    <>
      <div className='container mx-auto'>
        <div className='py-10 px-20'>
          <Steps size='small' current={currentStep} direction='horizontal'>
            <Step title='Customer Details' />
            <Step title='Warranty Card' />
            <Step title='Alloy Details' />
            <Step title='Vehicle Details' />
            <Step title='Review & Submit' />
          </Steps>
        </div>

        <div className='form-content md:px-40 px-0'>
          {checkOtp ? (
            renderOtpVerification()
          ) : (
            <>
              {renderStepContent()}

              <div className='steps-action mt-14 flex justify-between'>
                {currentStep > 0 && (
                  <Button
                    className='prev-button flex items-center'
                    onClick={prevStep}
                    size='large'
                  >
                    <ArrowLeftOutlined /> Previous
                  </Button>
                )}
                {currentStep === 0 && <div></div>}

                <Button
                  type='primary'
                  className={
                    currentStep === 4 ? 'submit-button' : 'continue-btn'
                  }
                  onClick={validateAndProceed}
                  size='large'
                >
                  {currentStep === 4 ? 'Submit Registration' : 'Continue'}{' '}
                  {currentStep < 4 && <ArrowRightOutlined />}
                </Button>
              </div>
            </>
          )}
        </div>

        {addAlloy && renderAddAlloyModal()}
        {addSize && renderAddSizeModal()}
        {addPcd && renderAddPcdModal()}
        {addHole && renderAddHoleModal()}
        {addFinish && renderAddFinishModal()}
      </div>
    </>
  )
}

export default AlloyRegistration
