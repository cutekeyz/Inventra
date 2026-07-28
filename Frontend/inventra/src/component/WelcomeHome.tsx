import { FaAnglesRight } from "react-icons/fa6";
import inventra from '../assets/inventra.png';
import { Link } from 'react-router-dom';

 const WelcomeHome = () => {
  return (

  <div className="min-h-screen bg-slate-950 flex flex-col justify-between">
      <div className="bg-slate-950 text-white pt-12 pb-6 px-6 relative">
        
               {/* Image Container */}
        <div className="w-full ">
          <img
            src={inventra}
            alt="Inventory logo"
            className="w-full h-full object-cover object-center"
          />
       </div>

       <div className="max-w-md mx-auto text-center z-10 relative">
          <h1 className="text-5xl font-black tracking-tight mb-6">
            Inventra
          </h1>
          <p className="text-blue-100 text-sm sm:text-base px-6">
            Streamline your stock transfers and track real-time inventory seamlessly.
          </p>
        </div>



        {/* Curvy Line Divider (SVG) */}
        <div className="absolute left-0 right-0 bottom-0 overflow-hidden leading-none translate-y-[99%]">
          <svg
            className="relative block w-full h-12 sm:h-16 text-[#ffbd24]"
            viewBox="0 0 1200 120"
            preserveAspectRatio="none"
          >
            <path
              d="M0,0 C150,90 350,-40 500,60 C650,160 900,10 1200,40 L1200,0 L0,0 Z"
              fill="currentColor"
            />
          </svg>
        </div>
      </div>
       

      <div className="flex-1 bg-slate-950 px-6 pb- flex flex-col justify-center items-center">
        <div className="w-full max-w-md space-y-6 text-center">


         <Link to="/userRoles">
         <button className="flex item-center justify-center w-full bg-[#ffbd24] text-black font-semibold py-3.5 px-6 rounded-xl transition-all">
            <FaAnglesRight className="text-3xl animate-pulse" />
            </button>
          </Link>
        </div>
      </div>


      <div className="font-bold flex item-center justify-center bg-[#ffbd24] py-4 w-full gap-1">
        <p>Built and Designed by</p> 
        <a href="#" target="blank">Tech Success</a>
      </div>
    </div>
  );
};

export default WelcomeHome;
