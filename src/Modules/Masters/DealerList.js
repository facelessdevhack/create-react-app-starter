import { Table } from 'antd'
import React, { useEffect } from 'react'
import { client } from '../../Core/client'

export default function DealerList () {
  const [data, setData] = React.useState([])
  const [search, setSearch] = React.useState('')

  useEffect(() => {
    client
      .get('/master/dealers')
      .then(res => {
        setData(Array.isArray(res.data) ? res.data : [])
      })
      .catch(error => {
        console.error('Error fetching dealer data:', error)
        setData([])
      })
  }, [])

  // Safe filter function with null checks
  const filteredData = data.filter(i => {
    if (!i) return false

    const buyerName = i.buyerName || ''
    const buyerContactNo = i.buyerContactNo || ''
    const searchTerm = search.toLowerCase()

    return (
      buyerName.toLowerCase().includes(searchTerm) ||
      buyerContactNo.toLowerCase().includes(searchTerm)
    )
  })

  const columns = [
    {
      title: 'Name',
      dataIndex: 'buyerName',
      key: 'id',
      width: '20%'
    },
    {
      title: 'Type',
      dataIndex: 'buyerType',
      key: 'buyerType'
    },
    {
      title: 'Address',
      dataIndex: 'buyerAddress',
      key: 'buyerAddress'
    },
    // {
    //   title: 'Point of Contact',
    //   dataIndex: 'buyerContactPerson',
    //   key: 'buyerContactPerson',
    // },
    {
      title: 'Phone No.',
      dataIndex: 'buyerContactNo',
      key: 'buyerContactNo'
    },
    {
      title: 'Login Id',
      dataIndex: 'loginId',
      key: 'loginId'
    }
  ]

  return (
    <div className='mt-5'>
      <div className='flex justify-start items-center my-5'>
        <input
          type='text'
          placeholder='Search by Name or Phone No.'
          className='form-control rounded-lg font-mono text-xs border-0 shadow-md w-64'
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>
      <Table bordered={true} columns={columns} dataSource={filteredData} />
    </div>
  )
}
