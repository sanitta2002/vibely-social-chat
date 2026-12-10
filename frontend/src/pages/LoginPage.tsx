import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthBrandHeader } from '../components/Navbar';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { ROUTES } from '../constants/routes.constants';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);

    try {
      await login({ identifier, password });
      toast.success('Welcome back!');
      navigate(ROUTES.DISCOVER);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-12">
      <Card className="w-full max-w-md bg-slate-900/70 p-8 shadow-2xl backdrop-blur">
        <AuthBrandHeader />

        <h2 className="mb-6 text-xl font-semibold text-white">Welcome back</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email or Username"
            type="text"
            required
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="alex@example.com or alex_wibe"
          />

          <Input
            label="Password"
            type="password"
            required
            enablePasswordToggle
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
          />

          <Button type="submit" loading={submitting} fullWidth>
            Sign In
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          New to Vibely?{' '}
          <Link
            to={ROUTES.REGISTER}
            className="font-medium text-violet-400 hover:text-violet-300"
          >
            Create an account
          </Link>
        </p>
      </Card>
    </div>
  );
}
export default LoginPage;
