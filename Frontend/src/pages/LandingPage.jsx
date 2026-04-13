import React from 'react'
import { Link, useNavigate } from 'react-router-dom';
import "../App.css";
export default function LandingPage(){

    const router = useNavigate();
    return (
        <div className ='landingPageContainer'>
            <nav>
                <div className='navHeader'>
                    <h2>Apna Video call</h2>
                </div>
                <div className='navlist'>
                    <p onClick={()=>{
                        router("/aljk23");
                    }}>Join as Guest</p>

                    <p onClick ={()=>{
                      router("/auth")
                    }}> Register</p>

                    <div onClick ={()=>{
                      router("/auth")
                    }}role='button'>
                        <p>Login</p>
                    </div>
                </div>
            </nav>

            <div className="landingMainContainer">
                <div>
                    <h1><span style={{color:"#FF9839"}}>Connect </span>with your loved ones</h1>
                    <p>Cover a distance by Apna Video call</p>
                    <div role='button'>
                        <Link to={"/auth"}>Get started</Link>

                    </div>
                </div>
            
            <img src="/mobile.png"/>
            </div>
        </div>
    )
} 