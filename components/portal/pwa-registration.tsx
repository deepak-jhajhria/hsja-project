"use client";
import {useEffect} from "react";
export function PwaRegistration(){useEffect(()=>{if(process.env.NODE_ENV==="production"&&"serviceWorker" in navigator&&window.isSecureContext){navigator.serviceWorker.register("/hsja-sw.js",{scope:"/"}).catch(()=>{/* Normal online access remains available. */});}},[]);return null;}
