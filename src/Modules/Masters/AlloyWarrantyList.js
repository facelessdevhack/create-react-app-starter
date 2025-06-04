import { Table } from 'antd'
import React, { useEffect } from 'react'
import { client } from '../../Core/client'

export default function AlloyWarrantyList () {
  const [data, setData] = React.useState([])
  const [search, setSearch] = React.useState('')

  useEffect(() => {
    client
      .get('/master/alloy-warranty')
      .then(res => {
        setData(Array.isArray(res.data) ? res.data : [])
      })
      .catch(error => {
        console.error('Error fetching warranty data:', error)
        setData([])
      })
  }, [])

  // Safe filter function with null checks
  const filteredData = data.filter(i => {
    if (!i) return false

    const customerName = i.customerName || ''
    const warrantyCardNo = i.warrantyCardNo || ''
    const searchTerm = search.toLowerCase()

    return (
      customerName.toLowerCase().includes(searchTerm) ||
      warrantyCardNo.toLowerCase().includes(searchTerm)
    )
  })

  const columns = [
    {
      title: 'Type',
      dataIndex: 'productType',
      key: 'id'
    },
    {
      title: 'Customer Name',
      dataIndex: 'customerName',
      key: 'customerName'
    },
    {
      title: 'Purchase Date',
      dataIndex: 'dop',
      key: 'dop'
    },
    {
      title: 'Warranty No.',
      dataIndex: 'warrantyCardNo',
      key: 'warrantyCardNo'
    },
    {
      title: 'Phone No.',
      dataIndex: 'mobileNo',
      key: 'mobileNo'
    },
    {
      title: 'Verification',
      dataIndex: 'otpVerified',
      key: 'otpVerified'
    },
    {
      title: 'Dealer Name',
      dataIndex: 'dealerName',
      key: 'dealerName'
    },
    {
      render: (text, record) => (
        <div>
          <a href={`/alloy-warranty/${record.id}`}>View</a>
        </div>
      )
    }
  ]

  return (
    <div className='mt-5'>
      <div className='flex justify-start items-center my-5'>
        <input
          type='text'
          placeholder='Search by Name or Warranty No.'
          className='form-control rounded-lg font-mono text-xs border-0 shadow-md w-64'
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>
      <Table bordered={true} columns={columns} dataSource={filteredData} />
    </div>
  )
}
