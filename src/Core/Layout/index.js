import { Layout, Avatar, Tooltip, Menu, Divider, Button } from 'antd'
import React, { useState, useEffect } from 'react'
import AlloyRegistration from '../../Modules/Alloy Registration/alloyRegistration'
import {
  UserOutlined,
  BellOutlined,
  QuestionCircleOutlined,
  PhoneOutlined,
  MailOutlined,
  HomeOutlined,
  ToolOutlined,
  ShoppingOutlined,
  TeamOutlined,
  ContactsOutlined,
  FacebookOutlined,
  InstagramOutlined,
  LinkedinOutlined,
  MenuOutlined
} from '@ant-design/icons'

const { Header, Content, Footer } = Layout

const App = () => {
  const [showMobileMenu, setShowMobileMenu] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth <= 768)
    }

    checkIfMobile()
    window.addEventListener('resize', checkIfMobile)

    return () => {
      window.removeEventListener('resize', checkIfMobile)
    }
  }, [])

  return (
    <Layout className='modern-layout'>
      <Header className='modern-header'>
        <div className='header-content container mx-auto flex justify-between items-center h-full'>
          <div className='brand-logo flex items-center'>
            <img
              src='/images/plati-logo.png'
              alt='Plati India Logo'
              className='logo-image'
            />
          </div>

          {/* <Menu mode='horizontal' className='header-menu'>
            <Menu.Item key='home' icon={<HomeOutlined />}>
              Home
            </Menu.Item>
            <Menu.Item key='products' icon={<ShoppingOutlined />}>
              Products
            </Menu.Item>
            <Menu.Item key='services' icon={<ToolOutlined />}>
              Services
            </Menu.Item>
            <Menu.Item key='dealers' icon={<TeamOutlined />}>
              Dealers
            </Menu.Item>
            <Menu.Item key='contact' icon={<ContactsOutlined />}>
              Contact
            </Menu.Item>
          </Menu>

          {isMobile && (
            <Button
              icon={<MenuOutlined />}
              className='mobile-menu-button'
              onClick={() => setShowMobileMenu(!showMobileMenu)}
            />
          )} */}

          {(!isMobile || showMobileMenu) && (
            <div className='header-actions'>
              <div className='contact-info'>
                <a
                  href='tel:+919915704380'
                  className='flex items-center justify-center text-gray-600 hover:text-red-600'
                >
                  <PhoneOutlined className='mr-1' /> +91-99157-04380
                </a>
                <a
                  href='mailto:sales@platiindia.com'
                  className='flex items-center justify-center text-gray-600 hover:text-red-600'
                >
                  <MailOutlined className='mr-1' /> sales@platiindia.com
                </a>
              </div>
            </div>
          )}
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

      <Content className='site-content'>
        <div className='container mx-auto px-4 py-8'>
          <AlloyRegistration />
        </div>
      </Content>

      <Footer className='modern-footer'>
        <div className='container mx-auto px-4 py-0'>
          <div className='footer-content grid grid-cols-1 md:grid-cols-1 gap-8'>
            <div className='footer-column'>
              <div className='footer-logo'>
                <img
                  src='/images/plati-footer-logo.png'
                  alt='Plati India'
                  className='footer-logo-image'
                />
              </div>
              <div className='contact-info mt-4 text-center'>
                <p>
                  <strong>Phone:</strong> +91-99157-04380
                </p>
                <p>
                  <strong>Email:</strong> sales@platiindia.com
                </p>
              </div>
            </div>
          </div>

          <Divider style={{ margin: '24px 0' }} />

          <div className='footer-bottom flex flex-col md:flex-row justify-between items-center'>
            <div className='footer-copyright'>
              © {new Date().getFullYear()} Plati India. All rights reserved.
            </div>
            <div className='footer-legal flex space-x-4 mt-4 md:mt-0'>
              <a href='#' className='footer-link'>
                Privacy Policy
              </a>
              <a href='#' className='footer-link'>
                Terms of Service
              </a>
              <a href='#' className='footer-link'>
                Sitemap
              </a>
            </div>
          </div>
        </div>
      </Footer>
    </Layout>
  )
}

export default App
