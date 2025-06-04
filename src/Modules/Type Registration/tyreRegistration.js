/* eslint-disable default-case */
import { LoadingOutlined, PlusOutlined } from '@ant-design/icons'
import { DatePicker, Divider, Form, message, Upload } from 'antd'
import moment from 'moment'
import React, { useEffect } from 'react'
import { client } from '../../Core/client'
import CustomSelect from '../../Core/common/CustomSelect'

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

const TyreRegistration = () => {
  const [patterns, setPatterns] = React.useState([])
  const [width, setWidth] = React.useState([])
  const [profile, setProfile] = React.useState([])
  const [dealers, setDealers] = React.useState(null)
  const [selectedDealer, setSelectedDealer] = React.useState(null)
  const [size, setSize] = React.useState([])
  const [checkOtp, setCheckOtp] = React.useState(false)
  const [imageUrl, setImageUrl] = React.useState()
  const [loading, setLoading] = React.useState(false)
  const [id, setId] = React.useState('')
  const [tyreRegistration, setTyreRegistration] = React.useState({
    dop: null,
    warranty_card_no: null,
    warranty_card_image: null,
    pattern_id: null,
    no_of_tyres: 0,
    customer_name: '',
    customer_email: '',
    vehicle_modal: '',
    vehicle_no: null,
    mobile_no: null,
    otp: 0
  })
  const [tyrePattern, setTyrePattern] = React.useState(0)
  const [widthId, setWidthId] = React.useState(0)
  const [profileId, setProfileId] = React.useState(0)
  const [tyreSize, setTyreSize] = React.useState(0)
  const [dotLength, setDotLength] = React.useState([])
  const [dotNumbers, setDotNumbers] = React.useState([
    {
      dot_no: null,
      serial_no: null
    }
  ])
  const [dealerId, setDealerId] = React.useState(0)
  const [renderStatus, setRenderStatus] = React.useState(0)

  // Add Tyre Pattern
  const [tyrePatternName, setTyrePatternName] = React.useState('')
  const [addTyrePattern, setAddTyrePattern] = React.useState(false)

  // Add Tyre Width
  const [tyreWidthName, setTyreWidthName] = React.useState('')
  const [addTyreWidth, setAddTyreWidth] = React.useState(false)

  // Add Tyre Profile
  const [tyreProfileName, setTyreProfileName] = React.useState('')
  const [addTyreProfile, setAddTyreProfile] = React.useState(false)

  // Add Tyre Size
  const [tyreSizeName, setTyreSizeName] = React.useState('')
  const [addTyreSize, setAddTyreSize] = React.useState(false)

  const postTyreRegistration = () => {
    const payload = {
      ...tyreRegistration,
      pattern_id: tyrePattern,
      width_id: widthId,
      profile_id: profileId,
      size_id: tyreSize,
      dealer_id: selectedDealer
    }
    client
      .post('/tyres/register-tyres', payload)
      .then(res => {
        message.success('tyres Registration Successfully')
        setCheckOtp(true)
        setId(res.data.id)
        setRenderStatus(1)
        // setTimeout(() => window.location.reload(), 2000);
      })
      .catch(err => {
        console.log(err)
      })
  }

  const generateOtp = () => {
    // generate 6 digit otp
    const otp = Math.floor(100000 + Math.random() * 900000)
    setTyreRegistration({ ...tyreRegistration, otp })
    client
      .post(`/alloys/update-otp`, {
        otp,
        id
      })
      .then(res => {
        console.log(res)
      })
      .catch(err => {
        console.log(err)
      })
    client
      .get(
        `http://164.52.195.161/API/SendMsg.aspx?uname=20191618&pass=U5JM1G99&send=PLATII&dest=+91${tyreRegistration.mobile_no}&msg=${otp} is the OTP for Online Registration Process at Plati India Pvt. Ltd&priority=1`
      )
      .then(res => {
        console.log(res)
      })
      .catch(err => {
        console.log(err)
      })
  }

  const verifyOtp = () => {
    client
      .post(`/alloys/verify-otp`, { id, otp: tyreRegistration.otp })
      .then(res => {
        client
          .get(
            `http://164.52.195.161/API/SendMsg.aspx?uname=20191618&pass=U5JM1G99&send=PLATII&dest=+91${tyreRegistration.mobile_no}&msg=Thank you for buying Plati Wheels. Your warranty is registered with us&priority=1`
          )
          .then(res => {
            console.log(res)
          })
          .catch(err => {
            console.log(err)
          })

        message.success('OTP Verified Successfully')
        // setCheckOtp(false);
        setTimeout(() => window.location.reload(), 2000)
      })
      .catch(err => {
        message.error('OTP Verification Failed')
      })
  }

  useEffect(() => {
    // Fetch all dropdown data with error handling
    Promise.all([
      client.get('/tyres/patterns'),
      client.get('/tyres/width'),
      client.get('/tyres/profiles'),
      client.get('/tyres/size'),
      client.get('/master/names')
    ])
      .then(([patternsRes, widthRes, profilesRes, sizeRes, dealersRes]) => {
        // Add null checks and ensure arrays
        setPatterns(Array.isArray(patternsRes.data) ? patternsRes.data : [])
        setWidth(Array.isArray(widthRes.data) ? widthRes.data : [])
        setProfile(Array.isArray(profilesRes.data) ? profilesRes.data : [])
        setSize(Array.isArray(sizeRes.data) ? sizeRes.data : [])
        setDealers(Array.isArray(dealersRes.data) ? dealersRes.data : [])
      })
      .catch(error => {
        console.error('Error fetching dropdown data:', error)
        message.error('Failed to load form data. Please refresh the page.')

        // Set empty arrays as fallback
        setPatterns([])
        setWidth([])
        setProfile([])
        setSize([])
        setDealers([])
      })
  }, [])

  const handleChange = info => {
    if (info.file.status === 'uploading') {
      setLoading(true)
      return
    }

    if (info.file.status === 'done') {
      // Handle the new storj-v2 response format
      if (
        info.file.response &&
        info.file.response.success &&
        info.file.response.data &&
        info.file.response.data.length > 0
      ) {
        const uploadedFile = info.file.response.data[0]
        setTyreRegistration({
          ...tyreRegistration,
          warranty_card_image: uploadedFile.fileUrl
        })
        // Get this url from response in real world.
        getBase64(info.file.originFileObj, url => {
          setLoading(false)
          setImageUrl(url)
        })
      } else {
        // Fallback for old format or error handling
        console.error(
          'Upload failed or unexpected response format:',
          info.file.response
        )
        setLoading(false)
        message.error('Failed to upload image')
      }
    }

    if (info.file.status === 'error') {
      setLoading(false)
      message.error('Failed to upload image')
    }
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

  const postDotDetails = () => {
    const payload = {
      dotNumbers,
      id
    }
    client
      .post('/tyres/dot-details', payload)
      .then(res => {
        message.success('Dot Details Added Successfully')
        setRenderStatus(2)
      })
      .catch(err => {
        console.log(err)
      })
  }

  useEffect(() => {
    setDotLength([...Array(4).keys()])
    // setDotLength([...Array(+tyreRegistration.no_of_tyres).keys()]);
  }, [])

  const handlePatternAdd = e => {
    e.preventDefault()
    const payload = {
      pattern_name: tyrePatternName
    }
    client
      .post('/tyres/add-patterns', payload)
      .then(res => {
        message.success('Patterns Added Successfully')
        setAddTyrePattern(false)
        client.get('/tyres/patterns').then(res => {
          setPatterns(res.data)
        })
        // setTimeout(() => window.location.reload(), 2000);
      })
      .catch(err => {
        console.log(err)
      })
  }

  const handleWidthAdd = e => {
    e.preventDefault()
    const payload = {
      width: tyreWidthName
    }
    client
      .post('/tyres/add-width', payload)
      .then(res => {
        message.success('Width Added Successfully')
        setAddTyreWidth(false)
        client.get('/tyres/width').then(res => {
          setWidth(res.data)
        })
        // setTimeout(() => window.location.reload(), 2000);
      })
      .catch(err => {
        console.log(err)
      })
  }
  const handleProfileAdd = e => {
    e.preventDefault()
    const payload = {
      profile: tyreProfileName
    }
    client
      .post('/tyres/add-profile', payload)
      .then(res => {
        message.success('Profile Added Successfully')
        setAddTyreWidth(false)
        client.get('/tyres/profiles').then(res => {
          setProfile(res.data)
        })
        // setTimeout(() => window.location.reload(), 2000);
      })
      .catch(err => {
        console.log(err)
      })
  }
  const handleSizeAdd = e => {
    e.preventDefault()
    const payload = {
      diameter: tyreSizeName
    }
    client
      .post('/tyres/add-size', payload)
      .then(res => {
        message.success('Size Added Successfully')
        setAddTyreWidth(false)
        client.get('/tyres/size').then(res => {
          setSize(res.data)
        })
        // setTimeout(() => window.location.reload(), 2000);
      })
      .catch(err => {
        console.log(err)
      })
  }

  const renderTyre = () => {
    switch (renderStatus) {
      case 0:
        return (
          <>
            <div className='grid grid-cols-6 gap-x-6'>
              <div className='inter-600 text-gray-700 col-span-2 text-left'>
                Date of Purchase*
              </div>
              <DatePicker
                onChange={e =>
                  setTyreRegistration({
                    ...tyreRegistration,
                    dop: moment(e).format('YYYY-MM-DD')
                  })
                }
                className='w-full float-left col-span-2'
              />
            </div>
            <Divider />

            {/* Warranty Card Details Start */}
            <h1 className='text-left inter-600 text-lg'>
              Warranty Card Details
            </h1>
            <div className='grid grid-cols-6 gap-x-6 mt-6 items-baseline'>
              <div className='inter-600 text-gray-700 col-span-2 text-left'>
                Warranty Card No.*
              </div>
              <Form.Item
                name='warrantyCard'
                rules={[
                  {
                    required: true,
                    message: 'Please input the Warranty Card Number!'
                  }
                ]}
                className='col-span-2'
              >
                <input
                  type='text'
                  onChange={e =>
                    setTyreRegistration({
                      ...tyreRegistration,
                      warranty_card_no: e.target.value
                    })
                  }
                  placeholder='Enter Warranty Card Number'
                  className='mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md'
                />
              </Form.Item>
            </div>
            <div className='grid grid-cols-6 gap-x-6 mt-6 items-baseline'>
              <div className='inter-600 text-gray-700 col-span-2 text-left'>
                Warranty Card Image*
              </div>
              <div className='col-span-2'>
                <div className='mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md'>
                  <div className='space-y-1 text-center'>
                    <Upload
                      name='avatar'
                      listType='picture-card'
                      className='avatar-uploader'
                      showUploadList={false}
                      action={`${client.defaults.baseURL}/upload/storj-v2`}
                      beforeUpload={beforeUpload}
                      onChange={handleChange}
                    >
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt='avatar'
                          style={{
                            width: '100%'
                          }}
                        />
                      ) : (
                        uploadButton
                      )}
                    </Upload>
                  </div>
                </div>
              </div>
            </div>

            <Divider />
            {/* Warranty Card Details End */}

            <h1 className='text-left inter-600 text-lg'>Dealers Details</h1>

            <div className='grid grid-cols-6 gap-x-6 mt-6 items-baseline'>
              <div className='inter-600 text-gray-700 col-span-2 text-left'>
                Dealer*
              </div>
              <Form.Item
                name='size'
                rules={[
                  {
                    required: true,
                    message: 'Please select the Size!'
                  }
                ]}
                className='col-span-2'
              >
                <CustomSelect
                  list={dealers}
                  name='dealer'
                  placeholder='Select Dealer'
                  onChange={setSelectedDealer}
                />
              </Form.Item>
            </div>
            <Divider />

            {/* Tyre Details Start */}

            <h1 className='text-left inter-600 text-lg'>Tyre Details</h1>

            <div className='grid grid-cols-6 gap-x-6 mt-6 items-baseline'>
              <div className='inter-600 text-gray-700 col-span-2 text-left'>
                Tyre Pattern*
              </div>
              <Form.Item
                name='tyre-pattern'
                rules={[
                  {
                    required: true,
                    message: 'Please input the Tyre Pattern!'
                  }
                ]}
                className='col-span-2'
              >
                <CustomSelect
                  list={patterns}
                  placeholder='Select Tyre Pattern'
                  name='tyrePattern'
                  onChange={setTyrePattern}
                />
              </Form.Item>
              <div className='flex justify-center'>
                <div className='mt-6 w-1/4'>
                  <button
                    type='button'
                    onClick={() => setAddTyrePattern(!addTyrePattern)}
                    className='group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500'
                  >
                    <PlusOutlined />
                  </button>
                </div>
              </div>
            </div>

            {addTyrePattern && (
              <div className='p-5 border border-black rounded-xl my-6'>
                <h1 className='text-left inter-600 text-lg'>Add New Pattern</h1>
                <div className='grid grid-cols-6 gap-x-6 mt-6 items-baseline'>
                  <div className='inter-600 text-gray-700 col-span-2 text-left'>
                    Enter Pattern*
                  </div>
                  <Form.Item
                    name='pattern'
                    rules={[
                      {
                        required: true,
                        message: 'Please input the Tyre Pattern!'
                      }
                    ]}
                    className='col-span-2'
                  >
                    <input
                      type='text'
                      placeholder='Enter Pattern'
                      value={tyrePatternName}
                      onChange={e => setTyrePatternName(e.target.value)}
                      className='mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md'
                    />
                  </Form.Item>
                </div>
                <div className='flex justify-center'>
                  <div className='mt-6 w-1/4'>
                    <button
                      type='button'
                      onClick={e => handlePatternAdd(e)}
                      className='group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500'
                    >
                      Add New Pattern
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className='grid grid-cols-6 gap-x-6 mt-6 items-baseline'>
              <div className='inter-600 text-gray-700 col-span-2 text-left'>
                Width*
              </div>
              <Form.Item
                name='width'
                rules={[
                  {
                    required: true,
                    message: 'Please input the Width!'
                  }
                ]}
                className='col-span-2'
              >
                <CustomSelect
                  list={width}
                  placeholder='Select Tyre Width'
                  name='width'
                  onChange={setWidthId}
                />
              </Form.Item>
              <div className='flex justify-center'>
                <div className='mt-6 w-1/4'>
                  <button
                    type='button'
                    onClick={() => setAddTyreWidth(!addTyreWidth)}
                    className='group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500'
                  >
                    <PlusOutlined />
                  </button>
                </div>
              </div>
            </div>

            {addTyreWidth && (
              <div className='p-5 border border-black rounded-xl my-6'>
                <h1 className='text-left inter-600 text-lg'>Add New Width</h1>
                <div className='grid grid-cols-6 gap-x-6 mt-6 items-baseline'>
                  <div className='inter-600 text-gray-700 col-span-2 text-left'>
                    Enter Width*
                  </div>
                  <Form.Item
                    name='width'
                    rules={[
                      {
                        required: true,
                        message: 'Please input the Tyre Width!'
                      }
                    ]}
                    className='col-span-2'
                  >
                    <input
                      type='text'
                      placeholder='Enter Width'
                      value={tyreWidthName}
                      onChange={e => setTyreWidthName(e.target.value)}
                      className='mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md'
                    />
                  </Form.Item>
                </div>
                <div className='flex justify-center'>
                  <div className='mt-6 w-1/4'>
                    <button
                      type='button'
                      onClick={e => handleWidthAdd(e)}
                      className='group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500'
                    >
                      Add New Width
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className='grid grid-cols-6 gap-x-6 mt-6 items-baseline'>
              <div className='inter-600 text-gray-700 col-span-2 text-left'>
                Profile*
              </div>
              <Form.Item
                name='profile'
                rules={[
                  {
                    required: true,
                    message: 'Please input the Profile!'
                  }
                ]}
                className='col-span-2'
              >
                <CustomSelect
                  list={profile}
                  placeholder='Select Tyre Profile'
                  name='profile'
                  onChange={setProfileId}
                />
              </Form.Item>
              <div className='flex justify-center'>
                <div className='mt-6 w-1/4'>
                  <button
                    type='button'
                    onClick={() => setAddTyreProfile(!addTyreProfile)}
                    className='group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500'
                  >
                    <PlusOutlined />
                  </button>
                </div>
              </div>
            </div>

            {addTyreProfile && (
              <div className='p-5 border border-black rounded-xl my-6'>
                <h1 className='text-left inter-600 text-lg'>Add New Profile</h1>
                <div className='grid grid-cols-6 gap-x-6 mt-6 items-baseline'>
                  <div className='inter-600 text-gray-700 col-span-2 text-left'>
                    Enter Profile*
                  </div>
                  <Form.Item
                    name='profile'
                    rules={[
                      {
                        required: true,
                        message: 'Please input the Tyre Profile!'
                      }
                    ]}
                    className='col-span-2'
                  >
                    <input
                      type='text'
                      placeholder='Enter Profile'
                      value={tyreProfileName}
                      onChange={e => setTyreProfileName(e.target.value)}
                      className='mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md'
                    />
                  </Form.Item>
                </div>
                <div className='flex justify-center'>
                  <div className='mt-6 w-1/4'>
                    <button
                      type='button'
                      onClick={e => handleProfileAdd(e)}
                      className='group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500'
                    >
                      Add New Profile
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className='grid grid-cols-6 gap-x-6 mt-6 items-baseline'>
              <div className='inter-600 text-gray-700 col-span-2 text-left'>
                Size*
              </div>
              <Form.Item
                name='size'
                rules={[
                  {
                    required: true,
                    message: 'Please input the Size!'
                  }
                ]}
                className='col-span-2'
              >
                <CustomSelect
                  list={size}
                  placeholder='Select Tyre Size'
                  name='size'
                  onChange={setTyreSize}
                />
              </Form.Item>
              <div className='flex justify-center'>
                <div className='mt-6 w-1/4'>
                  <button
                    type='button'
                    onClick={() => setAddTyreSize(!addTyreSize)}
                    className='group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500'
                  >
                    <PlusOutlined />
                  </button>
                </div>
              </div>
            </div>

            {addTyreSize && (
              <div className='p-5 border border-black rounded-xl my-6'>
                <h1 className='text-left inter-600 text-lg'>Add New Size</h1>
                <div className='grid grid-cols-6 gap-x-6 mt-6 items-baseline'>
                  <div className='inter-600 text-gray-700 col-span-2 text-left'>
                    Enter Size*
                  </div>
                  <Form.Item
                    name='size'
                    rules={[
                      {
                        required: true,
                        message: 'Please input the Tyre Size!'
                      }
                    ]}
                    className='col-span-2'
                  >
                    <input
                      type='text'
                      placeholder='Enter Size'
                      value={tyreSizeName}
                      onChange={e => setTyreSizeName(e.target.value)}
                      className='mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md'
                    />
                  </Form.Item>
                </div>
                <div className='flex justify-center'>
                  <div className='mt-6 w-1/4'>
                    <button
                      type='button'
                      onClick={e => handleSizeAdd(e)}
                      className='group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500'
                    >
                      Add New Size
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className='grid grid-cols-6 gap-x-6 mt-6 items-baseline'>
              <div className='inter-600 text-gray-700 col-span-2 text-left'>
                No of Tyres*
              </div>
              <Form.Item
                name='no-of-tyres'
                rules={[
                  {
                    required: true,
                    message: 'Please input the No. of Tyres!'
                  }
                ]}
                className='col-span-2'
              >
                <input
                  type='text'
                  placeholder='Enter No. of Tyres'
                  value={tyreRegistration.no_of_tyres}
                  onChange={e =>
                    setTyreRegistration({
                      ...tyreRegistration,
                      no_of_tyres: e.target.value
                    })
                  }
                  className='mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md'
                />
              </Form.Item>
            </div>
            <Divider />
            {/* Tyre Details End */}

            {/* Customer Details Start */}

            <h1 className='text-left inter-600 text-lg'>Customer Details</h1>

            <div className='grid grid-cols-6 gap-x-6 mt-6 items-baseline'>
              <div className='inter-600 text-gray-700 col-span-2 text-left'>
                Customer Name*
              </div>
              <Form.Item
                name='customer-name'
                rules={[
                  {
                    required: true,
                    message: 'Please input the Customer Name!'
                  }
                ]}
                className='col-span-2'
              >
                <input
                  type='text'
                  placeholder='Enter Customer Name'
                  value={tyreRegistration.customer_name}
                  onChange={e =>
                    setTyreRegistration({
                      ...tyreRegistration,
                      customer_name: e.target.value
                    })
                  }
                  className='mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md'
                />
              </Form.Item>
            </div>

            <div className='grid grid-cols-6 gap-x-6 mt-6 items-baseline'>
              <div className='inter-600 text-gray-700 col-span-2 text-left'>
                Mobile No.*
              </div>
              <Form.Item
                name='mobile'
                rules={[
                  {
                    required: true,
                    message: 'Please input the Mobile No.!'
                  }
                ]}
                className='col-span-2'
              >
                <input
                  type='text'
                  placeholder='Enter Customer Mobile No.'
                  value={tyreRegistration.mobile_no}
                  onChange={e =>
                    setTyreRegistration({
                      ...tyreRegistration,
                      mobile_no: e.target.value
                    })
                  }
                  className='mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md'
                />
              </Form.Item>
            </div>

            <div className='grid grid-cols-6 gap-x-6 mt-6 items-baseline'>
              <div className='inter-600 text-gray-700 col-span-2 text-left'>
                Email*
              </div>
              <Form.Item
                name='email'
                rules={[
                  {
                    required: false,
                    message: 'Please input the Email!'
                  }
                ]}
                className='col-span-2'
              >
                <input
                  type='text'
                  placeholder='Enter Customer Email'
                  value={tyreRegistration.customer_email}
                  onChange={e =>
                    setTyreRegistration({
                      ...tyreRegistration,
                      customer_email: e.target.value
                    })
                  }
                  className='mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md'
                />
              </Form.Item>
            </div>
            <Divider />
            {/* Customer Details End */}

            {/* Vehicle Details Start */}

            <h1 className='text-left inter-600 text-lg'>Vehicle Details</h1>

            <div className='grid grid-cols-6 gap-x-6 mt-6 items-baseline'>
              <div className='inter-600 text-gray-700 col-span-2 text-left'>
                Vehicle Model*
              </div>
              <Form.Item
                name='vehicle-model'
                rules={[
                  {
                    required: true,
                    message: 'Please input the Vehicle Model!'
                  }
                ]}
                className='col-span-2'
              >
                <input
                  type='text'
                  placeholder='Enter Vehicle Model'
                  value={tyreRegistration.vehicle_modal}
                  onChange={e =>
                    setTyreRegistration({
                      ...tyreRegistration,
                      vehicle_modal: e.target.value
                    })
                  }
                  className='mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md'
                />
              </Form.Item>
            </div>

            <div className='grid grid-cols-6 gap-x-6 mt-6 items-baseline'>
              <div className='inter-600 text-gray-700 col-span-2 text-left'>
                Vehicle No.*
              </div>
              <Form.Item
                name='vehicle-no'
                rules={[
                  {
                    required: true,
                    message: 'Please input the Vehicle No.!'
                  }
                ]}
                className='col-span-2'
              >
                <input
                  type='text'
                  placeholder='Enter Vehicle No.'
                  value={tyreRegistration.vehicle_no}
                  onChange={e =>
                    setTyreRegistration({
                      ...tyreRegistration,
                      vehicle_no: e.target.value
                    })
                  }
                  className='mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md'
                />
              </Form.Item>
            </div>
            <Divider />
            {/* Vehicle Details End */}

            {/* DOT Details Start */}

            <div className='flex justify-center'>
              <div className='mt-6 w-1/4'>
                <button
                  type='submit'
                  onClick={() => postTyreRegistration()}
                  className='group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500'
                >
                  Submit
                </button>
              </div>
            </div>
          </>
        )
      case 1:
        return (
          <>
            <h1 className='text-left inter-600 text-lg'>DOT Details</h1>
            {dotLength?.map((dot, index) => (
              <div key={index} className='mt-3'>
                <h1 className='text-left inter-600 text-lg'>
                  Tyre {index + 1}
                </h1>
                <div className='flex justify-between items-center gap-x-6'>
                  <div className='gap-x-6 mt-6 w-full items-baseline'>
                    <div className='inter-600 text-gray-700 col-span-2 text-left'>
                      DOT No.*
                    </div>

                    <input
                      type='text'
                      placeholder='Enter DOT No.'
                      value={dotNumbers[index]?.dot_no}
                      onChange={e => {
                        const dotNo = [...dotNumbers]
                        dotNo[index] = {
                          ...dotNumbers[index],
                          dot_no: +e.target.value
                        }
                        setDotNumbers(dotNo)
                      }}
                      maxLength={5}
                      className='mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md'
                    />
                  </div>

                  <div className='gap-x-6 mt-6 w-full items-baseline'>
                    <div className='inter-600 text-gray-700 col-span-2 text-left'>
                      Serial No.*
                    </div>
                    <input
                      type='text'
                      placeholder='Enter Serial No.'
                      maxLength={20}
                      value={dotNumbers[index]?.serial_no}
                      onChange={e => {
                        const dotNo = [...dotNumbers]
                        dotNo[index] = {
                          ...dotNumbers[index],
                          serial_no: e.target.value
                        }
                        setDotNumbers(dotNo)
                      }}
                      className='mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md'
                    />
                  </div>
                </div>
              </div>
            ))}
            <div className='flex justify-center'>
              <div className='mt-6 w-1/4'>
                <button
                  type='submit'
                  onClick={() => postDotDetails()}
                  className='group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500'
                >
                  Submit
                </button>
              </div>
            </div>
          </>
        )
      case 2:
        return (
          <>
            {tyreRegistration.otp === 0 && (
              <div className='flex justify-center'>
                <div className='mt-6 w-1/4'>
                  <button
                    onClick={() => generateOtp()}
                    className='group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500'
                  >
                    Generate Otp
                  </button>
                </div>
              </div>
            )}

            <div className='grid grid-cols-6 gap-x-6 mt-6 items-baseline'>
              <div className='inter-600 text-gray-700 col-span-2 text-left'>
                OTP*
              </div>
              <Form.Item
                name='Otp'
                rules={[
                  {
                    required: true,
                    message: 'Please input the Otp!'
                  }
                ]}
                className='col-span-2'
              >
                <input
                  type='text'
                  placeholder='Enter Customer OTP'
                  value={tyreRegistration.otp}
                  onChange={e =>
                    setTyreRegistration({
                      ...tyreRegistration,
                      otp: e.target.value
                    })
                  }
                  className='mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md'
                />
              </Form.Item>
            </div>
            <div className='flex justify-center'>
              <div className='mt-6 w-1/4'>
                <button
                  type='submit'
                  onClick={() => verifyOtp()}
                  className='group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500'
                >
                  Submit
                </button>
              </div>
            </div>
          </>
        )
    }
  }

  return (
    <div className='flex justify-center mt-5'>
      <div className='mt-5 md:mt-0 md:col-span-3 w-3/4'>
        <div className='shadow overflow-hidden sm:rounded-md'>
          <div className='px-4 py-5 bg-white sm:p-6'>
            <h1 className='text-left inter-600 text-2xl'>Tyre Registration</h1>
            <Divider />
            <Form
              name='alloy'
              //   labelCol={{
              //     span: 8,
              //   }}
              //   wrapperCol={{
              //     span: 16,
              //   }}
              initialValues={{
                remember: true
              }}
              //   onFinish={onFinish}
              //   onFinishFailed={onFinishFailed}
              autoComplete='off'
            >
              {renderTyre()}
            </Form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TyreRegistration
