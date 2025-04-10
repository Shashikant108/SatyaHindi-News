
// import { useState } from "react";
// import { FiMail } from "react-icons/fi";
// import { Link, useNavigate } from "react-router-dom";
// import { useUserContext } from "../../context/AuthContext"; 
// import featuredFetch from "../../utils/featured-fetch";
// import { ApiResult } from "../../utils/api-common";
// import { CMS_TOKEN_EXPIRATION } from "../../utils/constants";

// const Login = () => {
//   const [showPassword, setShowPassword] = useState(false);
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [emailError, setEmailError] = useState<string | null>(null);
//   const [passwordError, setPasswordError] = useState<string | null>(null);
//   const [loading, setLoading] = useState(false);

//   const { login } = useUserContext(); 
//   const navigate = useNavigate();

//   const validateEmail = (email: string) => {
//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     return emailRegex.test(email);
//   };

//   const handleLogin = async () => {
//     setEmailError(null);
//     setPasswordError(null);

//     let isValid = true;

//     if (!email) {
//       setEmailError("Email is required");
//       isValid = false;
//     } else if (!validateEmail(email)) {
//       setEmailError("Please enter a valid email address");
//       isValid = false;
//     }

//     if (!password) {
//       setPasswordError("Password is required");
//       isValid = false;
//     }

//     if (!isValid) return;

//     setLoading(true);

//     try {
//       const result = await featuredFetch<ApiResult<any>>({
//         input: "auth/login",
//         init: {
//           method: "POST",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//           },
//           body: JSON.stringify({ email, password }),
//         },
//       });

//       if (!result) throw new Error("No response received");

//       if (result.status === 1 && result.payload.token) {
//         const rememberMe = (document.getElementById("remember") as HTMLInputElement).checked;

//         // Use `login` from AuthContext

//         login(result.payload.userDetails, result.payload.token,rememberMe);

//         navigate("/"); 
//       } else {
//         alert(result.message || "Login failed");
//       }
//     } catch (error) {
//       console.error("Login error:", error);
//       alert("An error occurred while logging in.");
//     } finally {
//       setLoading(false);
//     }

//   };
//   return (
//     <div className="h-screen flex justify-center items-center">
//       <div className="w-full h-full flex justify-center">
//         <div className="w-full lg:w-1/2 sm:py-10 sm:px-20">
//           <div className="flex justify-center items-center gap-5">
//             <img src="/images/logofull.png" alt="Logo" />
//           </div>
//           <div className="mt-5">
//             <h1 className="text-2xl font-semibold">Sign in</h1>
//             <span className="text-gray-500">
//               Access the page engine using your email and password.
//             </span>
//           </div>

//           <div className="flex flex-col items-center">
//             <div className="w-full flex-1 mt-5">
//               <div className="container mx-auto relative">
//                 {/* Email Input */}
//                 <label>Email Address</label>
//                 <input
//                   className="w-full px-5 py-3 mt-2 rounded-lg font-medium border border-gray-500 focus:outline-red-400 text-sm"
//                   type="email"
//                   value={email}
//                   onChange={(e) => setEmail(e.target.value)}
//                 />
//                 <FiMail className="absolute top-11 right-4 text-gray-700" />
//                 {emailError && <p className="text-red-500 text-xs mt-1">{emailError}</p>}

//                 {/* Password Input */}
//                 <div className="relative mt-5">
//                   <label>Password</label>
//                   <input
//                     className="w-full px-5 py-3 mt-2 rounded-lg font-medium border border-gray-500 focus:outline-red-400 text-sm"
//                     type={showPassword ? "text" : "password"}
//                     placeholder="Password"
//                     value={password}
//                     onChange={(e) => setPassword(e.target.value)}
//                   />
//                   <button
//                     type="button"
//                     className="absolute right-4 top-11 text-gray-600"
//                     onClick={() => setShowPassword((prev) => !prev)}
//                   >
//                     <img
//                       className="w-5 h-5"
//                       src={
//                         showPassword
//                           ? "https://cdn-icons-png.flaticon.com/128/159/159604.png"
//                           : "https://cdn-icons-png.flaticon.com/128/10812/10812267.png"
//                       }
//                       alt={showPassword ? "Hide Password" : "Show Password"}
//                     />
//                   </button>
//                 </div>
//                 {passwordError && <p className="text-red-500 text-xs mt-1">{passwordError}</p>}

//                 {/* Remember Me & Forgot Password */}
//                 <div className="flex items-center justify-between my-5">
//                   <div className="flex items-start">
//                     <input
//                       id="remember"
//                       type="checkbox"
//                       className="w-4 h-4 border border-gray-300 rounded bg-gray-50 focus:ring-3 focus:ring-red-500 checked:bg-red-500 checked:border-red-500"
//                     />
//                     <label htmlFor="remember" className="ml-3 text-sm text-gray-500">
//                       Remember me
//                     </label>
//                   </div>

//                   <Link to="/account/forgot-password" className="text-sm font-medium text-red-500 hover:underline">
//                     Forgot password?
//                   </Link>
//                 </div>

//                 {/* Login Button */}
//                 <button
//                   onClick={handleLogin}
//                   className={`mt-5 tracking-wide font-semibold bg-red-600 text-gray-100 w-full py-2 rounded-lg ${
//                     loading ? "opacity-50 cursor-not-allowed" : "hover:bg-red-700"
//                   } transition-all duration-300 flex items-center justify-center focus:outline-none`}
//                   disabled={loading}
//                 >
//                   {loading ? "Signing in..." : "Sign in"}
//                 </button>
//               </div>
//               <div className="text-center mt-6">
//                 <p className="text-gray-500">
//                   © {new Date().getFullYear()} - Camword Private Limited
//                 </p>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Side Image */}
//         <div className="hidden lg:flex flex-1 items-center justify-center bg-contain bg-center bg-no-repeat">
//           <img
//             src="https://cdn.create.vista.com/api/media/small/202518270/stock-photo-stack-newspapers-side-view"
//             alt="Login"
//             className="w-full h-full"
//           />
//         </div>
//       </div>
//     </div>
//   );
// };






// export default Login;


import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useUserContext } from "../../context/AuthContext";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import { message } from "antd";
import { FaRegUser } from "react-icons/fa";


const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  // const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);  // Add rememberMe state

  const { login } = useUserContext();
  const navigate = useNavigate();

  const location = useLocation();
  const loginMessage = location.state?.message;

  useEffect(() => {
    if (loginMessage) {
      // message.warning(loginMessage); // Show warning message
      message.open({
        content: loginMessage,
        type: "warning", // Can be "success", "error", "info", "warning"
        duration: 3, // Message disappears after 3 seconds
        style: {
          color: "#faad14", // Warning color
          fontWeight: "semibold",
          fontSize: "18px",
          textAlign: "center",
        },
      });


    }
  }, [loginMessage]);


  // const validateEmail = (email: string) => {
  //   const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  //   return emailRegex.test(email);
  // };
  const [usernameError, setUsernameError] = useState<string | null>(null);

  const handleLogin = async () => {
    // setEmailError(null);
    setPasswordError(null);

    let isValid = true;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const mobileRegex = /^[6-9]\d{9}$/;

    if (!username) {
      setUsernameError("email or mobile number is required");
      isValid = false;
    } else if (!emailRegex.test(username) && !mobileRegex.test(username)) {
      setUsernameError("Please enter a valid email or mobile number");
      isValid = false;
    }

    // if (!email) {
    //   setEmailError("Email is required");
    //   isValid = false;
    // } else if (!validateEmail(email)) {
    //   setEmailError("Please enter a valid email address");
    //   isValid = false;
    // }

    if (!password) {
      setPasswordError("Password is required");
      isValid = false;
    }

    if (!isValid) return;

    setLoading(true);

    try {
      const result = await featuredFetch<ApiResult<any>>({
        input: "auth/login",
        init: {
          method: "POST",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ username, password }),
        },
      });

      // if (!result) throw new Error("No response received");

      if (result) {
        if (result.status === 1 && result.payload.token) {
          //    console.log("Remember Me login:", rememberMe);  // Log here to verify rememberMe value
          login(result.payload.userDetails, result.payload.token, rememberMe);  // Pass rememberMe to login
          message.open({
            type: "success",
            content: result.message,
            duration: 3, // Increase duration to 5 seconds                 
          });
          // console.log("result", result.message)
          navigate("/");

        }
        else {
          message.error(result.message || "Login failed");
        }
      }
    }
    catch (error: any) {
      message.open({
        type: "error",
        content: error,
        duration: 3, // Increase duration to 5 seconds                 
      });

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen flex justify-center items-center">
      <div className="w-full h-full flex justify-center">
        <div className=" relative w-full lg:w-1/2 sm:py-10 sm:px-20">
          <div className=" flex justify-center items-center gap-5">
            <img src="/images/logofull.png" alt="Logo" />
          </div>
          <div className="mt-5">
            <h1 className="text-2xl font-semibold">Sign in</h1>
            <span className="text-gray-500">
              Access the page engine using your email and password.
            </span>
          </div>

          <div className=" flex flex-col items-center">
            <div className=" w-full flex-1 mt-5">
              <div className="container mx-auto relative">
                {/* Email Input */}
                <label>Email / Mobile No</label>
                <input
                  className="w-full px-5 py-3 mt-2 rounded-lg font-medium border border-gray-500 focus:outline-red-400 text-sm"
                  // type="email"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
                <FaRegUser className="absolute top-11 right-4 text-gray-700" />
                {/* {emailError && <p className="text-red-500 text-xs mt-1">{emailError}</p>} */}
                {usernameError && <p className="text-red-500 text-sm mt-1">{usernameError}</p>}


                {/* Password Input */}
                <div className="relative mt-5">
                  <label>Password</label>
                  <input
                    className="w-full px-5 py-3 mt-2 rounded-lg font-medium border border-gray-500 focus:outline-red-400 text-sm"
                    type={showPassword ? "text" : "password"}
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="absolute right-4 top-11 text-gray-600"
                    onClick={() => setShowPassword((prev) => !prev)}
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
                      checked={rememberMe}  // Bind the checkbox state to rememberMe
                      onChange={() => setRememberMe(!rememberMe)}  // Toggle the value when clicked
                    />
                    <label htmlFor="remember" className="ml-3 text-sm text-gray-500">
                      Remember me
                    </label>
                  </div>

                  <Link to="/account/forgot-password" className="text-sm font-medium text-red-500 hover:underline">
                    Forgot password?
                  </Link>
                </div>

                {/* Login Button */}
                <button
                  onClick={handleLogin}
                  className={`mt-5 tracking-wide font-semibold bg-red-600 text-gray-100 w-full py-2 rounded-lg ${loading ? "opacity-50 cursor-not-allowed" : "hover:bg-red-700"
                    } transition-all duration-300 flex items-center justify-center focus:outline-none`}
                  disabled={loading}
                >
                  {loading ? "Signing in..." : "Sign in"}
                </button>
              </div>
              <div className=" flex items-center ">
                <p className=" absolute bottom-3 left-20 text-gray-500 text-sm font-semibold">
                  © {new Date().getFullYear()} - Camword Private Limited
                </p>


                <p className="text-gray-500 text-sm  absolute bottom-3 right-20 ">
                  <a
                    href="https://www.technovaticsolutions.com/"
                    target="_blank"
                    // rel="noopener noreferrer"
                    className="text-red-500 hover:underline font-semibold"
                  >
                    Powered by <span className="font-bold">Page Engine</span> 
                    </a>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Side Image */}
        <div className="hidden lg:flex flex-1 items-center justify-center bg-contain bg-center bg-no-repeat">
          <img
            src="https://cdn.create.vista.com/api/media/small/202518270/stock-photo-stack-newspapers-side-view"
            alt="Login"
            className="w-full h-full"
          />
        </div>
      </div>
    </div>
  );
};

export default Login;
