import React, { useState } from 'react';
import {Link, useNavigate} from 'react-router-dom';
import Validation from './LoginValidation';
import axios from 'axios';


function Login() {

    const [values, setValues] = useState({
        email: '',
        password: ''
    })

    const navigate = useNavigate();

    const [errors, setErrors] = useState({})

    const handleInput = (event) => {
        setValues(prev => ({...prev, [event.target.name]: [event.target.value]}))
    }

    const handleSubmit = (event) => {
        event.preventDefault();
        const err = Validation(values);
        setErrors(err);
        if(err.email === "" && err.password === ""){
            axios.post(`http://localhost:5000/api/login`, {
                email: values.email[0],
                password: values.password[0]
            })
            .then(res => {
                if(res.data.success){
                    localStorage.setItem('user', JSON.stringify(res.data.user));
                    navigate('/dashboard')
                }else {
                    alert(res.data.message || "Login failed")
                }
            })
            .catch(err => {
                console.log(err);
                alert("Login error. Please try again.");
            });

        }
    }


  return (
    <div className='d-flex justify-content-center align-items-center bg-primary vh-100'>
        <div className='bg-white p-3 rounded w-25'>
            <h4>Sign-In</h4>
            <form action="" onSubmit={handleSubmit}>
                <div className='mb-3'>
                    <label htmlFor="email" className='text-left'><strong>Email</strong></label>
                    <input type="email" name="email" placeholder='Enter Email' onChange={handleInput} className='form-control rounded-0'/>
                    {errors.email && <span className='text-danger'>{errors.email}</span>}
                </div>
                <div className='mb-3'>
                    <label htmlFor="password" className='text-left'><strong>Password</strong></label>
                    <input type="password" name="password" placeholder='Enter Password' onChange={handleInput} className='form-control rounded-0'/>
                    {errors.password && <span className='text-danger'>{errors.password}</span>}
                </div>
                <button type='submit' className='btn btn-success w-100'><strong>Log In</strong></button>
                <p></p>
                <Link to="/signup" className='btn btn-default border w-100 bg-light rounded-0 text-decoration-none'><strong>Create Account</strong></Link>
            </form>
        </div>
      
    </div>
  )
}

export default Login
