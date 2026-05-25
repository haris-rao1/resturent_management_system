"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, LayoutDashboard, Pizza, ReceiptText, Settings2 } from "lucide-react";
import Link from "next/link";

export default function Navbar() {
  const [openMenu, setOpenMenu] = useState(null);
  const navRef = useRef(null);

  const toggleMenu = (menu) => {
    setOpenMenu(openMenu === menu ? null : menu);
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setOpenMenu(null);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLinkClick = () => {
    setOpenMenu(null);
  };

  return (
    <nav
      ref={navRef}
      className="sticky top-0 z-50 flex w-full items-center justify-between border-b border-white/10 bg-slate-950/90 px-6 py-4 text-white shadow-md backdrop-blur"
    >
      <div className="flex items-center gap-3 text-xl font-bold tracking-wide">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/15 text-cyan-200 ring-1 ring-cyan-300/20">
          <Pizza size={20} />
        </span>
        <div>
          <div>Restaurant POS</div>
          <div className="text-xs font-normal text-slate-300">Menu, billing and thermal printing</div>
        </div>
      </div>

      <div className="flex items-center space-x-3 md:space-x-6">
        <Link onClick={handleLinkClick} href="/" className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-slate-100 hover:bg-white/10">
          <LayoutDashboard size={16} />
          POS
        </Link>

        <Link onClick={handleLinkClick} href="/dashboard" className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-slate-100 hover:bg-white/10">
          <ReceiptText size={16} />
          Overview
        </Link>

        <div className="relative">
          <button
            onClick={() => toggleMenu("products")}
            className="flex items-center gap-1 rounded-full px-4 py-2 text-sm font-medium text-slate-100 hover:bg-white/10"
          >
            Menu <ChevronDown size={16} />
          </button>
          {openMenu === "products" && (
            <div className="absolute z-10 mt-2 w-52 overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 text-slate-100 shadow-xl">
              <Link
                onClick={handleLinkClick}
                href="/categories/add"
                className="block px-4 py-3 hover:bg-white/10"
              >
                Manage Categories
              </Link>
              <Link
                onClick={handleLinkClick}
                href="/products/add"
                className="block px-4 py-3 hover:bg-white/10"
              >
                Add Product
              </Link>
              <Link
                onClick={handleLinkClick}
                href="/products/view"
                className="block px-4 py-3 hover:bg-white/10"
              >
                View Products
              </Link>
            </div>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => toggleMenu("orders")}
            className="flex items-center gap-1 rounded-full px-4 py-2 text-sm font-medium text-slate-100 hover:bg-white/10"
          >
            Orders <ChevronDown size={16} />
          </button>
          {openMenu === "orders" && (
            <div className="absolute z-10 mt-2 w-44 overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 text-slate-100 shadow-xl">
              <Link
                onClick={handleLinkClick}
                href="/invoices/add"
                className="block px-4 py-3 hover:bg-white/10"
              >
                New Bill
              </Link>
              <Link
                onClick={handleLinkClick}
                href="/invoices/view"
                className="block px-4 py-3 hover:bg-white/10"
              >
                Bill History
              </Link>
            </div>
          )}
        </div>

        <Link onClick={handleLinkClick} href="/dashboard" className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-slate-100 hover:bg-white/10">
          <Settings2 size={16} />
          Reports
        </Link>
      </div>
    </nav>
  );
}
