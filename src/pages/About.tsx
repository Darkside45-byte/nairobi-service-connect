import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, Users, Shield, Zap } from 'lucide-react';
import { COMPANY_CONFIG } from '@/lib/companyConfig';

const About = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="container max-w-6xl mx-auto">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">About {COMPANY_CONFIG.name}</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            {COMPANY_CONFIG.tagline}
          </p>
        </div>

        {/* Mission & Vision */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Our Mission</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 leading-relaxed">
                To create a trusted marketplace that connects Nairobi residents with verified,
                professional service providers, making it easy to find reliable help for home
                maintenance, cleaning, repairs, and more. We believe quality service should be
                accessible to everyone.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Our Vision</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 leading-relaxed">
                To become Kenya's leading service marketplace platform, empowering service
                providers with better opportunities and enabling customers to easily access
                quality, vetted services. We envision a future where finding trusted service
                providers is simple, transparent, and reliable.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Core Values */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Our Core Values</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader>
                <CheckCircle2 className="h-8 w-8 text-indigo-600 mb-2" />
                <CardTitle className="text-lg">Trust & Transparency</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  All providers are verified and ratings are authentic, ensuring you can trust
                  the services you book.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Users className="h-8 w-8 text-indigo-600 mb-2" />
                <CardTitle className="text-lg">Community First</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  We support local service providers and build a community where everyone benefits
                  from quality work.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Shield className="h-8 w-8 text-indigo-600 mb-2" />
                <CardTitle className="text-lg">Quality Assurance</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  We maintain high standards for all providers and handle disputes fairly to
                  ensure customer satisfaction.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Zap className="h-8 w-8 text-indigo-600 mb-2" />
                <CardTitle className="text-lg">Innovation</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  We continuously improve our platform with new features to make booking and
                  managing services easier.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Why Choose Us */}
        <div className="bg-white rounded-lg shadow-lg p-8 md:p-12 mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Why Choose Us?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-10 w-10 rounded-md bg-indigo-600 text-white">
                  ✓
                </div>
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900">Verified Providers</h3>
                <p className="text-gray-600 mt-2">
                  All service providers go through a thorough vetting process to ensure quality
                  and reliability.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-10 w-10 rounded-md bg-indigo-600 text-white">
                  ✓
                </div>
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900">Easy Booking</h3>
                <p className="text-gray-600 mt-2">
                  Browse services, select a provider, and book in just a few clicks. Simple and
                  straightforward.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-10 w-10 rounded-md bg-indigo-600 text-white">
                  ✓
                </div>
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900">Secure Payments</h3>
                <p className="text-gray-600 mt-2">
                  Your payment information is secure. We handle payments safely and transparently.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-10 w-10 rounded-md bg-indigo-600 text-white">
                  ✓
                </div>
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900">24/7 Support</h3>
                <p className="text-gray-600 mt-2">
                  Questions or issues? Our support team is here to help you whenever you need us.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-10 w-10 rounded-md bg-indigo-600 text-white">
                  ✓
                </div>
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900">Real Reviews</h3>
                <p className="text-gray-600 mt-2">
                  Read authentic reviews from real customers to make informed decisions about
                  which provider to book.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-10 w-10 rounded-md bg-indigo-600 text-white">
                  ✓
                </div>
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900">Best Prices</h3>
                <p className="text-gray-600 mt-2">
                  Competitive prices and transparent pricing with no hidden fees. What you see is
                  what you pay.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* By The Numbers */}
        <div className="bg-indigo-600 text-white rounded-lg p-8 md:p-12 mb-16">
          <h2 className="text-3xl font-bold text-center mb-12">By The Numbers</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold mb-2">500+</div>
              <p className="text-indigo-100">Active Service Providers</p>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">5,000+</div>
              <p className="text-indigo-100">Happy Customers</p>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">10,000+</div>
              <p className="text-indigo-100">Completed Bookings</p>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">4.8★</div>
              <p className="text-indigo-100">Average Rating</p>
            </div>
          </div>
        </div>

        {/* Team Section */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Our Team</h2>
          <Card>
            <CardHeader>
              <CardTitle>Passionate Experts</CardTitle>
              <CardDescription>
                Our team is dedicated to making service booking easy and reliable
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                We are a diverse team of engineers, designers, and business professionals from
                Nairobi with a passion for building solutions that solve real problems. We
                understand the challenges of finding reliable service providers and have built
                our platform to address them.
              </p>
              <p className="text-gray-600">
                Every team member is committed to creating a trustworthy marketplace that
                benefits both customers and service providers.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* CTA Section */}
        <div className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white rounded-lg p-8 md:p-12 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-lg text-indigo-100 mb-8 max-w-2xl mx-auto">
            Whether you need a service or want to become a provider, we're here to help you.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/services"
              className="px-8 py-3 bg-white text-indigo-600 font-semibold rounded-lg hover:bg-indigo-50 transition-colors"
            >
              Browse Services
            </a>
            <a
              href="/provider-signup"
              className="px-8 py-3 bg-indigo-700 text-white font-semibold rounded-lg hover:bg-indigo-800 transition-colors border border-indigo-500"
            >
              Become a Provider
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
