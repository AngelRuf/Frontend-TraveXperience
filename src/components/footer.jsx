import React from 'react';

const currentYear = new Date().getFullYear();

function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#0F1B2D] text-white dark:bg-black">
      <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-3 px-4 py-4 sm:flex-row sm:px-6 md:px-16">
        <div className="flex items-center gap-2">
          <img src="/logo_transparente-56.png" alt="" width="28" height="28" className="h-7 w-7 object-contain" />
          <span className="text-sm font-bold">TraveXperience</span>
        </div>
        <p className="text-center text-xs text-gray-400">
          © {currentYear} TraveXperience
        </p>
      </div>
    </footer>
  );
}

export default Footer;