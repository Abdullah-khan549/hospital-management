import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, Activity, ShieldCheck, Truck, BarChart3, Pill } from "lucide-react";
import { motion } from "framer-motion";

// Landing page for unauthenticated users
export default function Landing() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Navbar */}
      <header className="fixed w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-primary/10 p-2 rounded-lg">
              <Pill className="h-6 w-6 text-primary" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight text-gray-900">PharmaChain</span>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-medium text-gray-600 hover:text-primary transition-colors">Features</a>
            <a href="#solutions" className="text-sm font-medium text-gray-600 hover:text-primary transition-colors">Solutions</a>
            <a href="#about" className="text-sm font-medium text-gray-600 hover:text-primary transition-colors">About</a>
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/api/login">
              <Button variant="ghost" className="font-medium text-gray-600 hover:text-primary hover:bg-primary/5">Log in</Button>
            </Link>
            <Link href="/api/login">
              <Button className="shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all rounded-full px-6">
                Get Started <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden relative">
        <div className="absolute top-0 right-0 -z-10 opacity-10">
          <svg width="800" height="800" viewBox="0 0 800 800" fill="none">
            <circle cx="400" cy="400" r="400" fill="url(#paint0_radial)" />
            <defs>
              <radialGradient id="paint0_radial" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(400 400) rotate(90) scale(400)">
                <stop stopColor="#0EA5E9" />
                <stop offset="1" stopColor="#0EA5E9" stopOpacity="0" />
              </radialGradient>
            </defs>
          </svg>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="max-w-2xl"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-sm font-medium mb-6">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                </span>
                Next Generation Supply Chain
              </div>
              <h1 className="font-display text-5xl lg:text-7xl font-bold tracking-tight text-gray-900 leading-[1.1] mb-6">
                Transparency in <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-600">Healthcare</span> Logistics.
              </h1>
              <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                Secure, efficient, and transparent pharmaceutical supply chain management. Track medicines from manufacturing to delivery with real-time updates.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/api/login">
                  <Button size="lg" className="h-14 px-8 text-base rounded-full shadow-xl shadow-primary/20 hover:scale-105 transition-transform">
                    Start Platform
                  </Button>
                </Link>
                <Button size="lg" variant="outline" className="h-14 px-8 text-base rounded-full border-2 hover:bg-gray-50">
                  View Demo
                </Button>
              </div>
              
              <div className="mt-12 flex items-center gap-8 text-sm text-gray-500 font-medium">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-primary" />
                  <span>Secure & Verified</span>
                </div>
                <div className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-primary" />
                  <span>Real-time Tracking</span>
                </div>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative lg:h-[600px] w-full"
            >
              <div className="relative rounded-2xl overflow-hidden shadow-2xl border-4 border-white/50">
                {/* Descriptive comment for Unsplash fallback */}
                {/* pharmaceutical laboratory sterile environment */}
                <img 
                  src="/images/pharmaceutical-technicians-work-sterile-working-conditions-pharmaceutical-factory-scientists-wearing-protective-clothing.jpg" 
                  alt="Pharmaceutical Factory" 
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent">
                  <div className="absolute bottom-8 left-8 text-white">
                    <div className="bg-white/20 backdrop-blur-md p-4 rounded-xl border border-white/10 max-w-xs">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="h-2 w-2 rounded-full bg-green-400"></div>
                        <span className="text-sm font-medium">System Operational</span>
                      </div>
                      <p className="text-xs text-white/80">Tracking 14,203 active shipments across global networks.</p>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Floating Element */}
              <motion.div 
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -top-12 -right-8 bg-white p-6 rounded-xl shadow-xl border border-gray-100 max-w-xs hidden lg:block"
              >
                <div className="flex items-start gap-4">
                  <div className="bg-green-100 p-3 rounded-lg">
                    <Truck className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">Shipment Arrived</p>
                    <p className="text-sm text-gray-500 mt-1">Batch #8492 delivered to Central Hospital.</p>
                    <p className="text-xs text-green-600 font-medium mt-2">Just now</p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="font-display text-3xl font-bold text-gray-900 mb-4">Complete Supply Chain Visibility</h2>
            <p className="text-gray-600 text-lg">From raw materials to the patient, track every step of the pharmaceutical journey with precision and trust.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: ShieldCheck,
                title: "Anti-Counterfeit",
                description: "Ensure authenticity of medicines with immutable tracking records."
              },
              {
                icon: BarChart3,
                title: "Inventory Analytics",
                description: "Real-time insights into stock levels, expiry dates, and demand forecasting."
              },
              {
                icon: Truck,
                title: "Smart Logistics",
                description: "Automated routing and status updates for all shipments in transit."
              }
            ].map((feature, i) => (
              <div key={i} className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-shadow duration-300">
                <div className="bg-primary/5 w-14 h-14 rounded-xl flex items-center justify-center mb-6">
                  <feature.icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="font-display text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
