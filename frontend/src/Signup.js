import React , { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Validation from './SignupValidation';
import axios from 'axios'


function Signup() {
    const [values, setValues] = useState({
        name: '',
        email: '',
        password: '',
        role: 'Consultant',
        region: '',
        expertiseArea: ''
    })

    const [errors, setErrors] = useState({})

    const navigate = useNavigate();

    const handleInput = (event) => {
        setValues(prev => ({...prev, [event.target.name]: event.target.value}))
    }

    const handleSubmit = (event) => {
        event.preventDefault();
        const err = Validation(values);
        setErrors(err);
        if(err.name === "" && err.email === "" && err.password === "") {
            axios.post(`http://localhost:5000/api/signup`, {
                name: values.name,
                email: values.email,
                password: values.password,
                role: values.role,
                region: values.region,
                expertiseArea: values.expertiseArea
            })
            .then(res => {
                if(res.data.success){
                    alert('User registered successfully');
                    navigate('/');
                }else{
                    alert(res.data.message || 'Registration failed.')
                }
            })
            .catch(err => {
                console.log(err);
                alert('Registration error. Please try again.');
            });
        }
    }


  return (
    <div className='d-flex justify-content-center align-items-center bg-primary vh-100'>
        <div className='bg-white p-3 rounded w-25'>
            <h4>Sign-Up</h4>
            <form action="" onSubmit={handleSubmit}>
                <div className='mb-3'>
                    <label htmlFor="name" className='text-left'><strong>Name</strong></label>
                    <input type="text" name="name" placeholder='Enter Name' onChange={handleInput} className='form-control rounded-0'/>
                    {errors.name && <span className='text-danger'>{errors.name}</span>}
                </div>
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
                <div className='mb-3'>
                    <label htmlFor="role" className='text-left'><strong>Role</strong></label>
                    <select name="role" onChange={handleInput} className='form-control rounded-0' value={values.role}>
                        <option value="Consultant">Consultant</option>
                        <option value="SeniorConsultant">Senior Consultant</option>
                        <option value="SystemAdministrator">System Administrator</option>
                        <option value="KnowledgeChampion">Knowledge Champion</option>
                    </select>
                </div>
                <div className='mb-3'>
                    <label htmlFor="region" className='text-left'><strong>Region</strong></label>
                    <select name="region" onChange={handleInput} className='form-control rounded-0'>
                        <option value="">Select Region</option>
                        <option value="Europe">Europe</option>
                        <option value="Asia">Asia</option>
                        <option value="North America">North America</option>
                    </select>
                </div>
                <div className='mb-3'>
                    <label htmlFor="expertiseArea" className='text-left'><strong>Expertise Area</strong></label>
                    <input type="text" name="expertiseArea" placeholder='e.g. Cloud Computing, AI, etc.' onChange={handleInput} className='form-control rounded-0'/>
                </div>
                <button type='submit' className='btn btn-success w-100'><strong>Sign Up</strong></button>
                <p></p>
                <Link to="/" className='btn btn-default border w-100 bg-light rounded-0 text-decoration-none'><strong>Log In</strong></Link>
            </form>
        </div>
      
    </div>
  )
}

export default Signup
