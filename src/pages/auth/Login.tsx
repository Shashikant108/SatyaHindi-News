import { useState } from "react";
import { FaApple } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { FiMail } from "react-icons/fi";
import { RiFacebookCircleFill } from "react-icons/ri";
import { Link } from "react-router-dom";


const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleLogin = () => {
    let isValid = true;

    // Email validation
    if (!email) {
      setEmailError("Email is required");
      isValid = false;
    } else if (!validateEmail(email)) {
      setEmailError("Please enter a valid email address");
      isValid = false;
    } else {
      setEmailError(null);
    }

    // Password validation
    if (!password) {
      setPasswordError("Password is required");
      isValid = false;
    } else {
      setPasswordError(null);
    }

    if (isValid) {
      console.log("Logging in with:", { email, password });
      setEmail("");
      setPassword("");
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  return (
    <div className="h-screen flex justify-center items-center   bg-cover bg-no-repeat bg-center">
      <div className=" w-full h-full   flex justify-center flex-1 overflow-hidden  ">
        {/* Login Form */}
        <div className="w-full lg:w-1/2   sm:p-20 bg-gray-100">

          <div className="flex justify-center items-center gap-5 pt-3">

            <img src="https://play-lh.googleusercontent.com/oTUv7fvvZsWof7k1TJwjZwrkAhaSJBU67-pJG6YFjbKyMFKdOiKnS_MqkS0Y9gfiaK4E" alt="" className="w-10 rounded-md" />
            <h1 className="text-xl font-semibold">Satya Hindi</h1>
          </div>
          <div className=" mt-5">
            <h1 className="text-2xl font-semibold ">
              Sign in
            </h1>
            <span className="text-gray-500">Access the CRMS panel using your email and passcode.</span>

          </div>


          <div className="flex flex-col items-center">


            <div className="w-full flex-1 mt-5">
              <div className="container mx-auto relative ">
                {/* Email Input */}
                <label >Email Address</label>
                <input
                  className="w-full px-5 py-3 mt-2 rounded-lg font-medium  shadow-sm border-gray-200 placeholder-gray-500 text-sm focus:outline-none focus:border-gray-400 focus:bg-white"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <FiMail className="absolute top-10 right-4 text-gray-700 " />


                {emailError && <p className="text-red-500 text-xs mt-1">{emailError}</p>}

                {/* Password Input */}
                <div className="relative mt-5">
                  <label> Password</label>
                  <input
                    className="w-full mt-2 px-5 py-3 rounded-lg font-medium  shadow-sm border-gray-200 placeholder-gray-500 text-sm focus:outline-none focus:border-gray-400 focus:bg-white"
                    type={showPassword ? "text" : "password"}
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="absolute right-4 top-10   text-gray-600"
                    onClick={togglePasswordVisibility}
                  >
                    <img
                      className="w-5 h-5"
                      src={
                        showPassword
                          ? "https://cdn-icons-png.flaticon.com/128/159/159604.png"
                          : "https://cdn-icons-png.flaticon.com/128/10812/10812267.png"
                      }
                      alt={showPassword ? "Hide Password" : "Show Password"}
                    />
                  </button>
                </div>
                {passwordError && <p className="text-red-500 text-xs mt-1">{passwordError}</p>}

                {/* Remember Me & Forgot Password */}
                <div className="flex items-center justify-between my-5">
                  <div className="flex items-start">
                    <input
                      id="remember"
                      type="checkbox"
                      className="w-4 h-4 border border-gray-300 rounded bg-gray-50 focus:ring-3 focus:ring-red-500 checked:bg-red-500 checked:border-red-500"
                    />
                    <label htmlFor="remember" className="ml-3 text-sm text-gray-500">
                      Remember me
                    </label>
                  </div>


                  <Link to="forgotpassword" className="text-sm font-medium text-primary-600 hover:underline text-red-500">
                    Forgot password?
                  </Link>
                </div>

                {/* Login Button */}
                <button
                  onClick={handleLogin}
                  className="mt-5 tracking-wide font-semibold bg-red-600 text-gray-100 w-full py-2 rounded-lg hover:bg-red-700 transition-all duration-300 flex items-center justify-center focus:outline-none"
                >

                  <Link to="/dashboard" className="">
                    Sign in
                  </Link>

                </button>
              </div>
              <div className="text-center mt-6">
                <p className="text-gray-500">Copyright © 2025 - CAMWORD</p>
              </div>
            </div>
          </div>
        </div>

        {/* Side Image */}
        <div className="hidden lg:flex flex-1 items-center justify-center bg-contain bg-center bg-no-repeat">
          <div
            className="w-full bg-cover bg-center h-full "
          // style={{ backgroundImage: "url('/images/backgrounds/authside.png')" }}
          />

          <img src="https://cdn.create.vista.com/api/media/small/202518270/stock-photo-stack-newspapers-side-view" alt="" className="w-full h-full" />
        </div>
      </div>
    </div>
  );
};

export default Login;
