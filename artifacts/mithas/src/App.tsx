import { ClerkProvider, SignIn, SignUp, Show, useClerk } from '@clerk/react';
import { publishableKeyFromHost } from '@clerk/react/internal';
import { shadcn } from '@clerk/themes';
import { Switch, Route, Redirect, useLocation, Router as WouterRouter } from 'wouter';
import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useEffect, useRef } from 'react';
import { CartProvider } from '@/lib/cart-context';

// Pages
import HomePage from '@/pages/home';
import MenuPage from '@/pages/menu';
import GalleryPage from '@/pages/gallery';
import AboutPage from '@/pages/about';
import ContactPage from '@/pages/contact';
import DashboardPage from '@/pages/dashboard';
import OrderPage from '@/pages/order';

// Admin Pages
import AdminLayout from '@/components/layout/admin-layout';
import AdminDashboard from '@/pages/admin/dashboard';
import AdminMenu from '@/pages/admin/menu';
import AdminOrders from '@/pages/admin/orders';
import AdminReviews from '@/pages/admin/reviews';
import AdminGallery from '@/pages/admin/gallery';
import AdminSettings from '@/pages/admin/settings';
import AdminUsers from '@/pages/admin/users';

import MainLayout from '@/components/layout/layout';

const queryClient = new QueryClient();
const clerkPubKey = publishableKeyFromHost(window.location.hostname, import.meta.env.VITE_CLERK_PUBLISHABLE_KEY);
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath) ? path.slice(basePath.length) || "/" : path;
}

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: "clerk",
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: "#A60F1B",
    colorForeground: "#1a110e",
    colorMutedForeground: "#6b5c55",
    colorDanger: "#dc2626",
    colorBackground: "#fdf8f0",
    colorInput: "#ffffff",
    colorInputForeground: "#1a110e",
    colorNeutral: "#d4c5b8",
    fontFamily: "'Cormorant Garamond', Georgia, serif",
    borderRadius: "0.5rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "bg-[#fdf8f0] rounded-2xl w-[440px] max-w-full overflow-hidden shadow-xl",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: "text-[#1a110e] font-bold font-serif text-3xl",
    headerSubtitle: "text-[#6b5c55] font-sans",
    socialButtonsBlockButtonText: "text-[#1a110e] font-sans",
    formFieldLabel: "text-[#1a110e] font-sans",
    footerActionLink: "text-[#A60F1B] hover:text-[#8a0d16] font-sans",
    footerActionText: "text-[#6b5c55] font-sans",
    dividerText: "text-[#6b5c55] font-sans",
  },
};

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const queryClient = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (
        prevUserIdRef.current !== undefined &&
        prevUserIdRef.current !== userId
      ) {
        queryClient.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, queryClient]);

  return null;
}

function SignInPage() {
  return (
    <div className="min-h-[100dvh] flex items-center justify-center bg-[#fdf8f0] px-4 py-12">
      <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
    </div>
  );
}

function SignUpPage() {
  return (
    <div className="min-h-[100dvh] flex items-center justify-center bg-[#fdf8f0] px-4 py-12">
      <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />
    </div>
  );
}

function HomeRedirect() {
  return (
    <>
      <Show when="signed-in"><Redirect to="/dashboard" /></Show>
      <Show when="signed-out"><HomePage /></Show>
    </>
  );
}

function App() {
  const [, setLocation] = useLocation();
  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
        <CartProvider>
          <TooltipProvider>
            <Switch>
              <Route path="/sign-in/*?" component={SignInPage} />
              <Route path="/sign-up/*?" component={SignUpPage} />
              
              <Route path="/admin" nest>
                <AdminLayout>
                  <Switch>
                    <Route path="/" component={AdminDashboard} />
                    <Route path="/menu" component={AdminMenu} />
                    <Route path="/orders" component={AdminOrders} />
                    <Route path="/reviews" component={AdminReviews} />
                    <Route path="/gallery" component={AdminGallery} />
                    <Route path="/settings" component={AdminSettings} />
                    <Route path="/users" component={AdminUsers} />
                    <Route><Redirect to="/admin" /></Route>
                  </Switch>
                </AdminLayout>
              </Route>

              <Route>
                <MainLayout>
                  <Switch>
                    <Route path="/" component={HomeRedirect} />
                    <Route path="/menu" component={MenuPage} />
                    <Route path="/gallery" component={GalleryPage} />
                    <Route path="/about" component={AboutPage} />
                    <Route path="/contact" component={ContactPage} />
                    <Route path="/dashboard" component={DashboardPage} />
                    <Route path="/order" component={OrderPage} />
                    <Route><Redirect to="/" /></Route>
                  </Switch>
                </MainLayout>
              </Route>
            </Switch>
            <Toaster />
          </TooltipProvider>
        </CartProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

export default function Root() {
  return (
    <WouterRouter base={basePath}>
      <App />
    </WouterRouter>
  );
}
