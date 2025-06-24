


import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { message } from "antd";
import featuredFetch from "../../utils/featured-fetch";
import { CMS_TEMP_TOKEN } from "../../utils/constants";
import { FaEye, FaEyeSlash } from "react-icons/fa";

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [confirmPasswordError, setConfirmPasswordError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isTokenValid, setIsTokenValid] = useState<boolean | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    if (!token) {
      message.error("Invalid or expired reset link");
      navigate("/account/forgot-password");
      return;
    }

    const validateToken = async () => {
      localStorage.setItem(CMS_TEMP_TOKEN, token);
      try {
        const result = await featuredFetch({
          input: `auth/reset-password/verify`,
          tempToken: true,
          init: {
            headers: { source: "web-admin" },
            method: "POST",
          },
        }) as { status: number; message?: string };

        if (result?.status === 1) {
          setIsTokenValid(true);
        } else {
          message.error("Invalid or expired reset link");
          navigate("/account/forgot-password");
        }
      } catch (error: any) {
        message.error(error);
        navigate("/account/forgot-password");
      }
    };

    validateToken();
  }, [token, navigate]);

  const handleResetPassword = async () => {
    setPasswordError(null);
    setConfirmPasswordError(null);

    if (!password) {
      setPasswordError("Password is required");
      return;
    }

    if (password !== confirmPassword) {
      setConfirmPasswordError("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const result = await featuredFetch({
        input: "auth/reset-password",
        init: {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            source: "web-admin",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            newPassword: password,
            confirmPassword: confirmPassword,
          }),
        },
      }) as { status: number; message?: string };


      if (result?.status === 1) {
        message.success("Password reset successful");
        localStorage.removeItem(CMS_TEMP_TOKEN)
        console.log('handleResetPassword')
        navigate("/account/login");
      } else {
        message.error(result?.message || "Failed to reset password");
      }
    } catch (error: any) {
      message.error(error[0])

    }
    finally {
      setLoading(false);
    }
  };


  if (isTokenValid === null) {
    return <p className="text-center mt-10">Validating reset link...</p>;
  }

  return (
    <div className="h-screen flex justify-center items-center bg-cover bg-no-repeat bg-center">
      <div className="w-full h-full flex justify-center flex-1 overflow-hidden">
        <div className="relative w-full lg:w-1/2 sm:py-10 sm:px-20">
          <div className="flex justify-center items-center gap-5">
            <img src="/images/logofull.png" alt="Logo" />
          </div>
          <div className="mt-8">
            <h1 className="text-2xl font-semibold">Reset Password</h1>
            {/* <span className="text-gray-500">Please enter your new password.</span> */}
          </div>

          <div className="flex flex-col items-center">
            <div className="w-full flex-1 mt-4">
              <div className="container mx-auto relative">
                {/* Password Input */}
                <div className="relative mt-5">
                  {/* <label>Enter New Password</label> */}
                  <div className="relative">
                    <input
                      className="w-full px-5 py-3 mt-2 rounded-lg font-medium border border-gray-500 focus:outline-red-400 text-sm pr-10"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter New Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 transform -translate-y-1/2"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <FaEyeSlash /> : <FaEye />
                      }
                    </button>
                  </div>
                </div>
                {passwordError && <p className="text-red-500 text-xs mt-1">{passwordError}</p>}

                {/* Confirm Password Input */}
                <div className="relative mt-5">
                  {/* <label>Enter Confirm Password</label> */}
                  <div className="relative">
                    <input
                      className="w-full px-5 py-3 mt-2 rounded-lg font-medium border border-gray-500 focus:outline-red-400 text-sm pr-10"
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Enter Confirm Password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 transform -translate-y-1/2"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? <FaEyeSlash /> : <FaEye />
                      }
                    </button>
                  </div>
                </div>
                {confirmPasswordError && <p className="text-red-500 text-xs mt-1">{confirmPasswordError}</p>}

                {/* Submit Button */}
                <button
                  onClick={handleResetPassword}
                  className="mt-5 tracking-wide font-semibold bg-red-600 text-gray-100 w-full py-2 rounded-lg hover:bg-red-700 transition-all duration-300 flex items-center justify-center focus:outline-none"
                  disabled={loading}
                >
                  {loading ? "Submitting..." : "Submit"}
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
            alt="Newspapers"
            className="w-full h-full"
          />
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
