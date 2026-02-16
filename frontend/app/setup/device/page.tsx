import DeviceSetupPanel from "@/components/DeviceSetupPanel";

export default function DeviceSetupPage() {
  return (
    <main className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-lg mx-auto">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">
          Device Setup
        </h1>
        <p className="text-slate-600 mb-8">
          Allow camera and microphone access, then choose your devices below.
        </p>

        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <DeviceSetupPanel />
        </div>
      </div>
    </main>
  );
}
