"use client"

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import SiteLink from './SiteLink';
import Icon from './Icon';

interface NavLink {
    url: string;
    title: string;
    hint?: string;
}

interface SocialMediaLink {
    url: string;
    label: string;
    icon: string;
}

// The template's Header. Menu items come from Ghost (Settings > Navigation, primary) plus the
// gpuprops link; the toggle sits on the right on phones so it never overlaps the long name.
const Header: React.FC<{ logo: string; navlinks: NavLink[]; socialMediaLinks: SocialMediaLink[] }> = ({ logo, navlinks, socialMediaLinks }) => {
    const [showMenu, setShowMenu] = useState<boolean>(false);
    const pathname = usePathname();

    const toggleMenu = (): void => {
        setShowMenu(!showMenu);
    };

    useEffect(() => {
        setShowMenu(false);
    }, [pathname]);

    useEffect(() => {
        const handleOutsideClick = (event: MouseEvent) => {
            const target = event.target as HTMLElement;
            if (showMenu && !target.closest('.header-nav, .mobile-nav-toggle')) {
                setShowMenu(false);
            }
        };

        document.addEventListener('click', handleOutsideClick);

        return () => {
            document.removeEventListener('click', handleOutsideClick);
        };
    }, [showMenu]);

    const isCurrent = (url: string) => url !== '/' && pathname.startsWith(url);

    return (
        <nav className='z-20 fixed top-0 left-0 w-full h-20 bg-themecolor/50 backdrop-blur'>
            <div className="relative container mx-auto w-full h-20 flex items-center justify-between px-8 lg:px-10 xl:px-14">
                <div className="uppercase font-medium tracking-wider font-poppins"><SiteLink href="/">{logo}</SiteLink></div>
                <div className={`header-nav lg:inline-block ${showMenu ? 'block' : 'hidden'}`}>
                    <ul className="font-lora font-medium text-center z-10 absolute w-full py-4 space-y-2 top-20 bg-themecolor/95 left-0 lg:static lg:bg-transparent lg:py-0 lg:space-y-0 lg:align-middle lg:space-x-5 lg:text-[17px]">
                        {navlinks.map((item: NavLink, index: number) => (
                            <li key={index} className="list-none block w-full lg:inline-block lg:w-auto">
                                <SiteLink title={item.hint} className={`relative lg:before:content-[''] lg:before:absolute lg:before:-bottom-1 lg:before:left-0 lg:before:right-0 lg:before:h-px lg:before:bg-black lg:hover:before:w-full lg:before:animate-lineOut lg:hover:before:animate-lineIn ${isCurrent(item.url) ? 'italic' : ''}`} href={item.url}>{item.title}</SiteLink>
                            </li>
                        ))}
                    </ul>
                </div>
                <ul className="hidden sm:block space-x-4">
                    {socialMediaLinks.map((item: SocialMediaLink, index: number) => (
                        <li key={index} className="list-none inline-block"><a href={item.url} aria-label={item.label} rel="noopener"><Icon name={item.icon} className="w-4 h-4 inline-block align-[-2px]" /></a></li>
                    ))}
                </ul>
                {/* Mobile Nav Toggle */}
                <button aria-label="Menu" aria-expanded={showMenu} className={`mobile-nav-toggle inline-block absolute top-1/2 right-8 -translate-y-1/2 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 lg:hidden w-[26px] h-[10px] before:content-[''] before:absolute before:-inset-3 ${showMenu ? 'active' : ''}`} onClick={toggleMenu}>
                    <span className="block relative w-full h-[10px] before:content-[''] before:absolute before:left-0 before:top-0 before:bg-black before:w-full before:h-[2px] before:transition before:duration-100 after:content-[''] after:absolute after:left-0 after:bottom-0 after:bg-black after:w-full after:h-[2px] after:transition after:duration-100 after:scale-x-75 hover:after:scale-x-100"></span>
                </button>
            </div>
        </nav>
    );
};

export default Header;
