import React, { useContext } from 'react'
import { assets } from '../assets_admin/assets'
import { AdminContext } from '../context/AdminContext'
import {useNavigate} from 'react-router-dom'

const Navbar = () => {

const { aToken, setAToken } = useContext(AdminContext)
const navigate = useNavigate()

const logout = () => {
  navigate('/')
  aToken && setAToken('')
  aToken && localStorage.removeItem('aToken')
}

  return (
    <div className="flex justify-between items-center px-4 sm:px-10 py-3 border-b border-[#037c6e] bg-white">


      <div className='flex items-center gap-2 text-xs'>
       <h1 className='text-3xl font-bold text-green-400"'>CollegeFest</h1>
        <p className='border px-2.5 py-0.5 rounded-full border-gray-500 text-gray-600'>
          {aToken ? 'Admin' : 'Doctor'}
        </p>
      </div>

      <button onClick={logout} className='bg-[#037c6e] text-white text-sm px-10 py-2 rounded-full cursor-pointer'>
        Logout
      </button>

    </div>
  )
}

export default Navbar
