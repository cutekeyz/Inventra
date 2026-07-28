import { Link } from "react-router-dom";
import inventra from "../assets/inventra.png";

const roles = [
  {
    id: "engineer",
    title: "Sub Manager / Engineer",
    description: "Request items, log stock transfers, and track ongoing dispatches.",
    link: "/engineerLogin", 
    badgeColor: "border-amber-400/40 hover:border-amber-400 bg-amber-400/5",
    accentBg: "bg-amber-400/10 text-amber-400",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
  {
    id: "manager",
    title: "Manager",
    description: "Approve stock requests, dispatch transfers, and manage teams.",
    link: "/managerLogin",
    badgeColor: "border-emerald-500/40 hover:border-emerald-500 bg-emerald-500/5",
    accentBg: "bg-emerald-500/10 text-emerald-400",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
  },
  {
    id: "admin",
    title: "Administrator",
    description: "Full system access, manage user permissions, and audit logs.",
    link: "/adminLogin",
    badgeColor: "border-blue-500/40 hover:border-blue-500 bg-blue-500/5",
    accentBg: "bg-blue-500/10 text-blue-400",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    ),
  },
];

const UserRoles = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center px-4 pb-30">
      {/* Brand Header */}
      <div className="flex flex-col items-center max-w-md w-full text-center pb-20">
        <div className="w-30 h-30 mb-4 rounded-2xl bg-slate-900 border border-slate-800 p-3 shadow-xl flex items-center justify-center">
          <img
            src={inventra}
            alt="Inventra logo"
            className="w-full h-full object-contain"
          />
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-white mb-2">
          Inventra
        </h1>
        <p className="text-slate-400 text-sm leading-relaxed px-6">
          Select your portal below to access inventory management and stock transfers.
        </p>
      </div>

      {/* Role Selection Options */}
      <div className="w-full max-w-md space-y-6">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 text-center mb-2">
          Select Access Level
        </h2>

        {roles.map((role) => (
          <Link key={role.id} to={role.link} className="block group">
            <div className={`p-4 rounded-2xl border ${role.badgeColor} transition-all duration-200 flex items-start gap-4 shadow-sm group-hover:scale-[1.01]`}>
              {/* Icon Container */}
              <div className={`p-3 rounded-xl ${role.accentBg} shrink-0 mt-0.5`}>
                {role.icon}
              </div>

              {/* Text Meta */}
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-white group-hover:text-amber-400 transition-colors">
                    {role.title}
                  </h3>
                  <span className="text-slate-500 group-hover:translate-x-1 transition-transform text-lg">
                    &rarr;
                  </span>
                </div>
                <p className="text-xs text-slate-400 leading-snug mt-1">
                  {role.description}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default UserRoles;