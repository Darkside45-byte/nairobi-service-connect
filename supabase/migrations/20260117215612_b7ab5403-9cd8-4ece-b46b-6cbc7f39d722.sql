-- Create role enum
CREATE TYPE public.app_role AS ENUM ('admin', 'provider', 'customer');

-- Create user_roles table (separate from profiles for security)
CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer function to check roles (prevents RLS recursion)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- RLS for user_roles
CREATE POLICY "Users can view their own roles"
ON public.user_roles FOR SELECT
USING (auth.uid() = user_id);

-- Create service_categories table
CREATE TABLE public.service_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    icon TEXT,
    base_price INTEGER NOT NULL DEFAULT 0,
    duration_estimate TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.service_categories ENABLE ROW LEVEL SECURITY;

-- Anyone can view service categories
CREATE POLICY "Service categories are publicly viewable"
ON public.service_categories FOR SELECT
USING (true);

-- Create providers table
CREATE TABLE public.providers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
    service_category_id UUID REFERENCES public.service_categories(id) NOT NULL,
    business_name TEXT,
    bio TEXT,
    id_document_url TEXT,
    verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'approved', 'rejected')),
    is_available BOOLEAN NOT NULL DEFAULT true,
    rating NUMERIC(3,2) DEFAULT 0,
    total_jobs INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.providers ENABLE ROW LEVEL SECURITY;

-- Providers can view and update their own profile
CREATE POLICY "Providers can view their own profile"
ON public.providers FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Providers can update their own profile"
ON public.providers FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their provider profile"
ON public.providers FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Customers can view approved providers
CREATE POLICY "Customers can view approved providers"
ON public.providers FOR SELECT
USING (verification_status = 'approved');

-- Create bookings table
CREATE TABLE public.bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    provider_id UUID REFERENCES public.providers(id),
    service_category_id UUID REFERENCES public.service_categories(id) NOT NULL,
    scheduled_date DATE NOT NULL,
    scheduled_time TEXT NOT NULL,
    address TEXT NOT NULL,
    notes TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'in_progress', 'completed', 'cancelled')),
    total_amount INTEGER,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- Customers can view their own bookings
CREATE POLICY "Customers can view their own bookings"
ON public.bookings FOR SELECT
USING (auth.uid() = customer_id);

-- Customers can create bookings
CREATE POLICY "Customers can create bookings"
ON public.bookings FOR INSERT
WITH CHECK (auth.uid() = customer_id);

-- Customers can update their own bookings (cancel)
CREATE POLICY "Customers can update their own bookings"
ON public.bookings FOR UPDATE
USING (auth.uid() = customer_id);

-- Providers can view bookings assigned to them
CREATE POLICY "Providers can view assigned bookings"
ON public.bookings FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM public.providers p 
        WHERE p.id = provider_id AND p.user_id = auth.uid()
    )
);

-- Providers can update bookings assigned to them
CREATE POLICY "Providers can update assigned bookings"
ON public.bookings FOR UPDATE
USING (
    EXISTS (
        SELECT 1 FROM public.providers p 
        WHERE p.id = provider_id AND p.user_id = auth.uid()
    )
);

-- Add triggers for updated_at
CREATE TRIGGER update_service_categories_updated_at
BEFORE UPDATE ON public.service_categories
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_providers_updated_at
BEFORE UPDATE ON public.providers
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_bookings_updated_at
BEFORE UPDATE ON public.bookings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default service categories
INSERT INTO public.service_categories (name, slug, description, icon, base_price, duration_estimate) VALUES
('Home Cleaning', 'cleaning', 'Professional cleaning for your home or office', 'Sparkles', 2000, '2-4 hours'),
('Laundry Services', 'laundry', 'Complete laundry solutions including wash, dry, fold, and ironing', 'Shirt', 500, '24-48 hours'),
('Handyman Services', 'handyman', 'Skilled technicians for all your home repair needs', 'Wrench', 1500, '1-3 hours');

-- Add provider role when provider profile is created
CREATE OR REPLACE FUNCTION public.handle_new_provider()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.user_id, 'provider')
    ON CONFLICT (user_id, role) DO NOTHING;
    RETURN NEW;
END;
$$;

CREATE TRIGGER on_provider_created
AFTER INSERT ON public.providers
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_provider();