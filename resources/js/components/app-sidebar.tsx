import { Link } from '@inertiajs/react';
import {
    BookOpen,
    Boxes,
    Briefcase,
    Building2,
    ClipboardCheck,
    ClipboardList,
    FolderGit2,
    LayoutGrid,
    Package,
    Ruler,
    Shapes,
    Tag,
    Wrench,
} from 'lucide-react';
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
import { index as propertiesIndex } from '@/routes/properties';
import { index as issuancesIndex } from '@/routes/issuances';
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
];

const inventoryNavItems: NavItem[] = [
    {
        title: 'Item Catalog',
        href: itemsIndex(),
        icon: Package,
    },
    {
        title: 'Properties',
        href: propertiesIndex(),
        icon: ClipboardList,
    },
    {
        title: 'Issuances (PAR/ICS)',
        href: issuancesIndex(),
        icon: ClipboardCheck,
    },
];

const masterDataNavItems: NavItem[] = [
    {
        title: 'Offices',
        href: officesIndex(),
        icon: Building2,
    },
    {
        title: 'Positions',
        href: positionsIndex(),
        icon: Briefcase,
    },
    {
        title: 'Brands',
        href: brandsIndex(),
        icon: Tag,
    },
    {
        title: 'Models',
        href: modelsIndex(),
        icon: Boxes,
    },
    {
        title: 'Classifications',
        href: classificationsIndex(),
        icon: Shapes,
    },
    {
        title: 'Categories',
        href: categoriesIndex(),
        icon: FolderGit2,
    },
    {
        title: 'Units',
        href: unitsIndex(),
        icon: Ruler,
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



export function AppSidebar() {
    return (
        <Sidebar collapsible="icon" variant="sidebar">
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
                <NavMain items={mainNavItems} label="Platform" />
                <NavMain items={inventoryNavItems} label="Inventory" />
                <NavMain items={masterDataNavItems} label="Master Data" />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
