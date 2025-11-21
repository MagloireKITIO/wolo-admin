'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { navigationItems, filterNavigationByRole, NavItem } from '@/lib/navigation';
import { useAuth } from '@/hooks/useAuth';
import { ChevronDown, ChevronRight, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';

export function Sidebar() {
  const pathname = usePathname();
  const { admin } = useAuth();
  const [expandedItems, setExpandedItems] = useState<string[]>([]);

  if (!admin) return null;

  // Filtrer la navigation selon le rôle de l'admin
  const filteredNav = filterNavigationByRole(navigationItems, admin.role);

  const toggleExpand = (title: string) => {
    setExpandedItems((prev) =>
      prev.includes(title) ? prev.filter((item) => item !== title) : [...prev, title]
    );
  };

  const isActive = (href: string) => pathname === href;
  const isParentActive = (item: NavItem) => {
    if (item.href && isActive(item.href)) return true;
    if (item.children) {
      return item.children.some((child) => child.href && isActive(child.href));
    }
    return false;
  };

  const renderNavItem = (item: NavItem, depth = 0) => {
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedItems.includes(item.title);
    const active = item.href ? isActive(item.href) : isParentActive(item);

    if (hasChildren) {
      return (
        <div key={item.title} className="space-y-1">
          <Button
            variant="ghost"
            className={cn(
              'w-full justify-between',
              depth > 0 && 'pl-8',
              active && 'bg-accent'
            )}
            onClick={() => toggleExpand(item.title)}
          >
            <div className="flex items-center gap-2">
              <item.icon className="h-4 w-4" />
              <span>{item.title}</span>
            </div>
            {isExpanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </Button>

          {isExpanded && (
            <div className="space-y-1 pl-4">
              {item.children.map((child) => renderNavItem(child, depth + 1))}
            </div>
          )}
        </div>
      );
    }

    return (
      <Link key={item.href} href={item.href!}>
        <Button
          variant="ghost"
          className={cn(
            'w-full justify-start',
            depth > 0 && 'pl-8',
            active && 'bg-accent'
          )}
        >
          <item.icon className="h-4 w-4 mr-2" />
          {item.title}
        </Button>
      </Link>
    );
  };

  return (
    <div className="flex h-screen w-64 flex-col border-r bg-background">
      {/* Logo */}
      <div className="flex h-16 items-center border-b px-6">
        <Link href="/dashboard" className="flex items-center gap-2">
          <Heart className="h-6 w-6 text-primary" />
          <span className="text-lg font-bold">Dating Admin</span>
        </Link>
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="space-y-1">
          {filteredNav.map((item) => renderNavItem(item))}
        </nav>
      </ScrollArea>

      {/* Footer avec infos admin */}
      <div className="border-t p-4">
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium">{admin.fullName}</p>
          <p className="text-xs text-muted-foreground">{admin.email}</p>
          <p className="text-xs text-muted-foreground">
            Rôle: <span className="font-medium">{admin.role}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
