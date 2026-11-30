import { Link } from '@inertiajs/react';
import { BookOpen, Building2, FolderGit2, LayoutGrid, Settings, Tag, Wrench } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { index as brandsIndex } from '@/routes/brands';
import { index as itemsIndex } from '@/routes/items';
import { index as categoriesIndex } from '@/routes/categories';
import { index as classificationsIndex } from '@/routes/classifications';
import { index as unitsIndex } from '@/routes/units';
import { dashboard } from '@/routes';
import { index as modelsIndex } from '@/routes/models';
import { index as oemsIndex } from '@/routes/oems';
import { index as officesIndex } from '@/routes/offices';
import { index as positionsIndex } from '@/routes/positions';
import { index as typesIndex } from '@/routes/types';
import type { NavItem } from '@/types';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: LayoutGrid,
    },
    {
        title: 'Item Catalog',
        href: itemsIndex(),
        icon: Tag,
    },
    {
        title: 'Offices',
        href: officesIndex(),
        icon: Building2,
    },
    {
        title: 'Positions',
        href: positionsIndex(),
        icon: Wrench,
    },
    {
        title: 'Models',
        href: modelsIndex(),
        icon: Settings,
    },
    {
        title: 'Brands',
        href: brandsIndex(),
        icon: Tag,
    },
    {
        title: 'Classifications',
        href: classificationsIndex(),
        icon: Tag,
    },
    {
        title: 'Categories',
        href: categoriesIndex(),
        icon: Tag,
    },
    {
        title: 'Units',
        href: unitsIndex(),
        icon: Tag,
    },
    {
        title: 'Types',
        href: typesIndex(),
        icon: Tag,
    },
    {
        title: 'OEMs',
        href: oemsIndex(),
        icon: Wrench,
    },
];

const footerNavItems: NavItem[] = [
    {
        title: 'Repository',
        href: 'https://github.com/laravel/react-starter-kit',
        icon: FolderGit2,
    },
    {
        title: 'Documentation',
        href: 'https://laravel.com/docs/starter-kits#react',
        icon: BookOpen,
    },
];

export function AppSidebar() {
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
