import { usePageTitle } from '../../hooks/usePageTitle';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Stethoscope, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { useDoctorAuth } from '../../context/DoctorAuthContext';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});
type FormData = z.infer<typeof schema>;

export function DoctorLogin() {
  usePageTitle('Doctor Sign In');
  const { doctorLogin } = useDoctorAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  async function onSubmit(data: FormData) {
    try {
      await doctorLogin(data.email, data.password);
      toast.success('Welcome back, Doctor!');
      navigate('/doctor/dashboard');
    } catch (err: any) {
      const message = err.response?.data?.message ?? 'Login failed';
      setError('root', { message });
      toast.error(message);
    }
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="mb-4">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-emerald-600 transition-colors">
            <ArrowLeft size={16} />
            Back to Home
          </Link>
        </div>
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-emerald-600 font-bold text-2xl mb-2">
            <Stethoscope size={28} />
            DocBook
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Doctor Portal</h1>
          <p className="text-gray-500 text-sm mt-1">Sign in to manage your appointments</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {errors.root && (
              <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
                {errors.root.message}
              </div>
            )}
            <Input
              label="Email address"
              type="email"
              placeholder="doctor@example.com"
              leftIcon={<Mail size={16} />}
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              leftIcon={<Lock size={16} />}
              error={errors.password?.message}
              {...register('password')}
            />
            <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" size="lg" isLoading={isSubmitting}>
              Sign In
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-gray-100 text-center text-sm text-gray-500">
            Not a doctor?{' '}
            <Link to="/login" className="text-blue-600 font-medium hover:underline">
              Patient sign in
            </Link>
          </div>

          <div className="mt-4 bg-emerald-50 rounded-xl p-4 text-xs text-gray-500 space-y-1">
            <p className="font-medium text-gray-700 mb-2">Demo credentials:</p>
            <p>Email: <span className="font-mono text-gray-800">sarah.mitchell@docbook.com</span></p>
            <p>Password: <span className="font-mono text-gray-800">Doctor123!</span></p>
          </div>
        </div>
      </div>
    </div>
  );
}
