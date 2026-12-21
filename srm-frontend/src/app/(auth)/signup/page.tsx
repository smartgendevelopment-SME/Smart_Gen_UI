import { Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import { SmartGenSignupWizard } from '@/components/signup/smartgen/signup-wizard';

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FCFDFE]">
          <Loader2 className="h-8 w-8 animate-spin text-[#038593]" aria-label="Loading registration" />
        </div>
      }
    >
      <SmartGenSignupWizard />
    </Suspense>
  );
}
