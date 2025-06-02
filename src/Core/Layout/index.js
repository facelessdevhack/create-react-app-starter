import { Layout, Avatar, Tooltip } from 'antd'
import React from 'react'
import AlloyRegistration from '../../Modules/Alloy Registration/alloyRegistration'
import {
  UserOutlined,
  BellOutlined,
  QuestionCircleOutlined,
  PhoneOutlined,
  MailOutlined
} from '@ant-design/icons'

const { Header, Content, Footer } = Layout

const App = () => {
  return (
    <Layout className='modern-layout'>
      <Header className='modern-header'>
        <div className='header-content container mx-auto flex justify-between items-center h-full'>
          <div className='brand-logo flex items-center'>
            <div className='logo-circle'>P</div>
            <div className='brand-name'>PLATI WARRANTY</div>
          </div>

          <div className='header-actions flex items-center'>
            <div className='contact-info hidden md:flex items-center mr-6'>
              <a
                href='tel:+919915704380'
                className='flex items-center mr-4 text-gray-600 hover:text-red-600'
              >
                <PhoneOutlined className='mr-1' /> +91-99157-04380
              </a>
              <a
                href='mailto:sales@platiindia.com'
                className='flex items-center text-gray-600 hover:text-red-600'
              >
                <MailOutlined className='mr-1' /> sales@platiindia.com
              </a>
            </div>
            <Tooltip title='Help'>
              <QuestionCircleOutlined className='header-icon' />
            </Tooltip>
            <Tooltip title='Notifications'>
              <BellOutlined className='header-icon' />
            </Tooltip>
            <div className='user-profile flex items-center'>
              <span className='user-name'>Admin</span>
              <Avatar icon={<UserOutlined />} className='user-avatar' />
            </div>
          </div>
        </div>
      </Header>

      <div className='hero-section'>
        <div className='container mx-auto px-4 py-16'>
          <div className='hero-content'>
            <h1 className='hero-title'>Alloy Wheel Warranty Registration</h1>
            <p className='hero-description'>
              Register your premium alloy wheels warranty with Plati - ensuring
              quality and peace of mind for years to come.
            </p>
          </div>
        </div>
      </div>

      <Content className='w-screen'>
        <div className='w-screen mx-auto'>
          <AlloyRegistration />
        </div>
      </Content>

      <Footer className='modern-footer'>
        <div className='container mx-auto px-4'>
          <div className='footer-content'>
            <div className='footer-logo'>PLATI</div>
            <div className='footer-copyright'>
              © {new Date().getFullYear()} Plati India. All rights reserved.
            </div>
            <div className='footer-links'>
              <a href='#' className='footer-link'>
                Find a Dealer
              </a>
              <a href='#' className='footer-link'>
                Become a Dealer
              </a>
              <a href='#' className='footer-link'>
                Contact Us
              </a>
            </div>
          </div>
        </div>
      </Footer>
    </Layout>
  )
}

export default App
