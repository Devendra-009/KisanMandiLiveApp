import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { loginWithGoogle } from "@/services/auth.service";
import useAuth from "@/hooks/useAuth";

let googleScriptPromise = null;
let googleInitializedClientId = null;
let googleCallback = null;

function loadGoogleScript() {
  if (window.google?.accounts?.id) return Promise.resolve();
  if (googleScriptPromise) return googleScriptPromise;

  googleScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(
      'script[src="https://accounts.google.com/gsi/client"]'
    );

    if (existing) {
      existing.addEventListener("load", resolve, { once: true });
      existing.addEventListener("error", reject, { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = resolve;
    script.onerror = () => reject(new Error("Google Identity Services failed to load."));
    document.head.appendChild(script);
  });

  return googleScriptPromise;
}

export default function GoogleSignInButton({
  role = "farmer",
  label = "Continue with Google",
}) {
  const containerRef = useRef(null);
  const mountedRef = useRef(true);
  const navigate = useNavigate();
  const { fetchCurrentUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  useEffect(() => {
    mountedRef.current = true;

    async function initialize() {
      if (!clientId) {
        setLoading(false);
        setError("Google Sign-In is not configured.");
        return;
      }

      try {
        await loadGoogleScript();

        if (!window.google?.accounts?.id) {
          throw new Error("Google Identity Services is unavailable.");
        }

        googleCallback = async (response) => {
          try {
            setError("");
            setLoading(true);

            if (!response?.credential) {
              throw new Error("Google did not return a credential.");
            }

            await loginWithGoogle({
              credential: response.credential,
              role,
            });

            await fetchCurrentUser();
            toast.success("Google login successful");
            navigate("/");
          } catch (err) {
            console.error("Google login failed:", err);
            const message =
              err?.response?.data?.message ||
              err?.message ||
              "Google login failed";
            if (mountedRef.current) setError(message);
            toast.error(message);
          } finally {
            if (mountedRef.current) setLoading(false);
          }
        };

        // React StrictMode can mount effects twice in development.
        // Google Identity Services should be initialized only once per client ID.
        if (googleInitializedClientId !== clientId) {
          window.google.accounts.id.initialize({
            client_id: clientId,
            callback: (response) => googleCallback?.(response),
          });
          googleInitializedClientId = clientId;
        }

        if (!containerRef.current || !mountedRef.current) return;

        containerRef.current.innerHTML = "";
        window.google.accounts.id.renderButton(containerRef.current, {
          theme: "outline",
          size: "large",
          shape: "pill",
          text: label.toLowerCase().includes("sign up") ? "signup_with" : "signin_with",
          width: 320,
          logo_alignment: "left",
        });

        setLoading(false);
      } catch (err) {
        console.error("Google initialization error:", err);
        if (mountedRef.current) {
          setError(err?.message || "Unable to initialize Google Sign-In.");
          setLoading(false);
        }
      }
    }

    initialize();

    return () => {
      mountedRef.current = false;
    };
  }, [clientId, role, label, navigate, fetchCurrentUser]);

  if (!clientId) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center dark:border-slate-700 dark:bg-slate-900/60">
        <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
          Google Sign-In is not configured
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Add VITE_GOOGLE_CLIENT_ID to client/.env
        </p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-2">
      <div ref={containerRef} className="flex min-h-[44px] w-full justify-center" />
      {loading && (
        <p className="text-center text-xs text-slate-500 dark:text-slate-400">
          Loading Google Sign-In…
        </p>
      )}
      {error && (
        <p className="text-center text-xs text-red-500 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
