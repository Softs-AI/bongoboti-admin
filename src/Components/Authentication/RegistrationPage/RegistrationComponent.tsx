import { ROUTES } from "@/Routes";
import { BASE_URL } from "@/environment/environment";
import axios from "axios";
// import { signIn } from "next-auth/react";
// import Image from "next/image";
// import Link from "next/link";
// import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";

const RegistrationComponent = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useNavigate();

  const handleRegister = async (e: any) => {
    e.preventDefault();
    const userData = {
      name: name,
      email: email,
      mobileNumber: phone,
      username: username,
      password: password,
      role: "user",
    };

    try {
      const res = await axios.post(`${BASE_URL}/users/add-new`, userData);
      if (res.status === 201) {
        setError(res.data.message);
      } else if (res.status === 200) {
        /*  const signInData = await signIn("credentials", {
          email: email,
          password: password,
          redirect: false,
        }); */
        toast.success("Account Created successfully");
        router("/auth/login");
      }
    } catch (error: any) {
      setError("something wrong try again");
    }
  };
  return (
    <div className="mt-2">
      <div className="flex items-center justify-center pb-8">
        <div className="border-primary w-96 rounded-lg bg-slate-200 px-8 py-4 shadow-lg">
          <h1 className="text-center text-2xl font-semibold">Registration</h1>
          <div className="mb-8 flex items-center justify-center">
            <img
              height={100}
              width={100}
              src="https://cdn-icons-png.flaticon.com/512/295/295128.png" // Replace with the path to your company logo image
              alt="Company Logo"
              className="mr-2 h-12 w-12"
            />
          </div>

          {/* Login Form */}
          <form className="space-y-4">
            <div className="flex space-x-2">
              <div className="flex-1">
                {/* <label htmlFor="firstName" className="block font-medium">
                  Name
                </label> */}
                <input
                  type="text"
                  id="firstName"
                  className="w-full rounded-lg border px-4 py-2 text-sm font-normal focus:ring focus:ring-blue-300"
                  placeholder="Enter your first name"
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>

            <div>
              {/*  <label htmlFor="mobile" className="block font-medium">
                Mobile Number
              </label> */}
              <input
                type="number"
                id="mobile"
                className="w-full rounded-lg border px-4 py-2 text-sm font-normal focus:ring focus:ring-blue-300"
                placeholder="Enter your mobile number"
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div>
              {/* <label htmlFor="email" className="block font-medium">
                Email
              </label> */}
              <input
                type="email"
                id="email"
                className="w-full rounded-lg border px-4 py-2 text-sm font-normal focus:ring focus:ring-blue-300"
                placeholder="Enter your email address"
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              {/* <label htmlFor="username" className="block font-medium">
                Username
              </label> */}
              <input
                type="text"
                id="username"
                className="w-full rounded-lg border px-4 py-2 text-sm font-normal focus:ring focus:ring-blue-300"
                placeholder="Enter your username"
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>

            <div>
              {/*  <label htmlFor="password" className="block font-medium">
                Password
              </label> */}
              <input
                type="password"
                id="password"
                className="w-full rounded-lg border px-4 py-2 text-sm font-normal focus:ring focus:ring-blue-300"
                placeholder="Enter your password"
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {error ? (
              <span className="text-sm font-normal" style={{ color: "red" }}>
                {error}
              </span>
            ) : (
              ""
            )}

            <button
              type="submit"
              className="w-full rounded-lg bg-blue-500 py-2 font-normal text-white hover:bg-blue-600"
              onClick={(e) => handleRegister(e)}
            >
              Register
            </button>
          </form>

          {/* Quick Login Options */}
          <div className="mt-6">
            {/* <p className="text-center text-gray-600">Or login with</p> */}
            <div>
              <button
                className="flex w-full items-center  justify-center  gap-2 rounded-lg border border-red-500 p-4 py-2 font-normal text-white"
                // onClick={() => signIn("google")}
              >
                <img
                  height={100}
                  width={100}
                  src="https://i.ibb.co/JQr2Whx/download-removebg-preview.png"
                  alt="jfjf"
                  style={{ height: "30px", width: "40px" }}
                />
                <p className="font-bold text-black">Log In Using Google</p>
              </button>
              {/*  <button
                className="w-full py-2 text-white bg-blue-500 rounded-lg hover:bg-blue-600 font-normal mt-2"
                onClick={() => signIn("facebook")}
              >
                Log in with Facebook
              </button> */}
            </div>
          </div>

          {/* Create Account Button */}
          <div className="mt-6 text-center">
            <Link to={ROUTES.LOG_IN} className="text-sm font-normal">
              <span>Already have an account ? </span>
              <span className="text-blue-500 hover:underline">Log In</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegistrationComponent;
