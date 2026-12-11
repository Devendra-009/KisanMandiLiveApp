import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BrainCircuit,
  CheckCircle2,
  ImagePlus,
  Leaf,
  Minus,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import toast from "react-hot-toast";
import MainLayout from "@/layouts/MainLayout";
import useCrops from "@/hooks/useCrops";
import { getAIStatus, getCropInsights, predictCrop } from "@/services/ai.service";

export default function CropAI() {
  const { data: cropData, isLoading: cropsLoading } = useCrops();
  const crops = cropData?.data || [];

  const [selectedCropId, setSelectedCropId] = useState("");
  const [marketCropId, setMarketCropId] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [prediction, setPrediction] = useState(null);
  const [insight, setInsight] = useState(null);
  const [aiStatus, setAiStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [insightLoading, setInsightLoading] = useState(false);

  const selectedCropName = useMemo(
    () => crops.find((crop) => String(crop._id) === String(selectedCropId))?.name || "",
    [crops, selectedCropId]
  );

  useEffect(() => {
    let alive = true;
    getAIStatus()
      .then((response) => alive && setAiStatus(response?.data || null))
      .catch(() => alive && setAiStatus({ configured: false }));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!file) {
      setPreview("");
      return undefined;
    }

    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    if (!marketCropId) {
      setInsight(null);
      return undefined;
    }

    let alive = true;
    setInsightLoading(true);
    getCropInsights(marketCropId)
      .then((response) => alive && setInsight(response?.data || null))
      .catch((error) => {
        if (alive) {
          setInsight(null);
          toast.error(error?.response?.data?.message || "Unable to load market insights");
        }
      })
      .finally(() => alive && setInsightLoading(false));

    return () => {
      alive = false;
    };
  }, [marketCropId]);

  const chooseImage = (event) => {
    const next = event.target.files?.[0] || null;
    if (!next) return;

    if (!next.type.match(/^image\/(jpeg|png)$/)) {
      toast.error("For AI analysis, use a JPG or PNG image.");
      return;
    }

    if (next.size > 5 * 1024 * 1024) {
      toast.error("AI images must be 5MB or smaller.");
      return;
    }

    setFile(next);
    setPrediction(null);
  };

  const runPrediction = async () => {
    if (!file) {
      toast.error("Choose a crop image first.");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("image", file);
      formData.append("cropHint", selectedCropName);

      const response = await predictCrop(formData);
      setPrediction(response?.data || null);
      toast.success("Crop analysis completed");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Unable to analyze the image");
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>
      <div className="mx-auto max-w-6xl space-y-6">
        <section className="hero-surface p-7 sm:p-9">
          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-extrabold ring-1 ring-white/15">
              <BrainCircuit size={14} /> AI Crop Studio
            </div>
            <h1 className="mt-4 text-3xl font-black sm:text-4xl">
              Understand a crop photo and its market direction.
            </h1>
            <p className="mt-3 text-sm leading-6 text-green-50/85 sm:text-base">
              AI can identify likely crops and visible condition clues, while the market card compares recent platform listings. Use the result as decision support, not as a guaranteed diagnosis or price forecast.
            </p>
          </div>
        </section>

        <section className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-3">
            {aiStatus?.configured ? (
              <CheckCircle2 className="mt-0.5 text-green-600" size={20} />
            ) : (
              <AlertTriangle className="mt-0.5 text-amber-500" size={20} />
            )}
            <div>
              <p className="font-black">AI provider status</p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {aiStatus?.configured
                  ? `Connected to ${aiStatus.model || "the configured OpenAI model"}.`
                  : "OpenAI is not configured yet. Historical market statistics still work."}
              </p>
            </div>
          </div>
          <div className="text-xs font-semibold text-slate-400">
            Add OPENAI_API_KEY in <code>server/.env</code>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-[1.05fr_.95fr]">
          <section className="card p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-green-700 dark:text-green-400">01 · Vision</p>
                <h2 className="mt-1 text-xl font-black">Image prediction</h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Upload a clear JPG or PNG of the crop, leaf, fruit or harvest.
                </p>
              </div>
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-green-50 text-green-700 dark:bg-green-950/50 dark:text-green-300">
                <Leaf size={19} />
              </span>
            </div>

            <div className="mt-5 space-y-4">
              <label className="block text-sm font-extrabold">
                Optional crop hint
                <select
                  value={selectedCropId}
                  onChange={(event) => setSelectedCropId(event.target.value)}
                  className="input-premium mt-2"
                  disabled={cropsLoading}
                >
                  <option value="">Let AI identify it</option>
                  {crops.map((crop) => (
                    <option key={crop._id} value={crop._id}>{crop.name}</option>
                  ))}
                </select>
              </label>

              <label className="flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-green-300 bg-green-50/60 p-5 text-center transition hover:bg-green-50 dark:border-green-800 dark:bg-green-950/20 dark:hover:bg-green-950/35">
                <input type="file" hidden accept="image/jpeg,image/png" onChange={chooseImage} />
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-green-700 shadow-sm dark:bg-slate-900 dark:text-green-300">
                  <ImagePlus size={23} />
                </span>
                <p className="mt-3 text-sm font-extrabold">{file ? file.name : "Choose crop image"}</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">JPG or PNG · maximum 5MB</p>
              </label>

              {preview && (
                <div className="relative overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-900">
                  <img src={preview} alt="Selected crop" className="h-72 w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setFile(null)}
                    className="absolute right-3 top-3 rounded-full bg-slate-950/70 px-3 py-1.5 text-xs font-bold text-white backdrop-blur"
                  >
                    Remove
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={runPrediction}
                disabled={loading || !file}
                className="w-full rounded-xl bg-green-700 px-4 py-3 font-extrabold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Analyzing image…" : "Analyze crop photo"}
              </button>
            </div>

            {prediction?.analysis && (
              <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/70">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Likely crop</p>
                    <p className="mt-1 text-xl font-black">{prediction.analysis.crop || "Unknown"}</p>
                  </div>
                  {prediction.analysis.confidence != null && (
                    <span className="rounded-full bg-green-100 px-3 py-1.5 text-xs font-black text-green-800 dark:bg-green-950/70 dark:text-green-300">
                      {prediction.analysis.confidence}% confidence
                    </span>
                  )}
                </div>

                <div className="mt-4 space-y-3">
                  <ResultBlock title="Condition / observation" text={prediction.analysis.diagnosis} />
                  <ResultBlock title="Practical next step" text={prediction.analysis.advice} />
                </div>
              </div>
            )}
          </section>

          <section className="card p-5 sm:p-6">
            <div>
              <p className="text-xs font-black uppercase tracking-widest text-green-700 dark:text-green-400">02 · Market</p>
              <h2 className="mt-1 text-xl font-black">Observed price direction</h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                The calculation compares two recent groups of active listings for the selected crop.
              </p>
            </div>

            <select
              value={marketCropId}
              onChange={(event) => setMarketCropId(event.target.value)}
              className="input-premium mt-5"
              disabled={cropsLoading}
            >
              <option value="">Select a crop</option>
              {crops.map((crop) => (
                <option key={crop._id} value={crop._id}>{crop.name}</option>
              ))}
            </select>

            {insightLoading ? (
              <div className="mt-8 rounded-2xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                Calculating market observations…
              </div>
            ) : insight?.trend?.available ? (
              <div className="mt-5 space-y-4">
                <div className="rounded-2xl bg-slate-900 p-5 text-white dark:bg-black/30">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Estimated listing change</p>
                  <div className="mt-2 flex items-end gap-3">
                    <p className="text-4xl font-black">{Math.abs(insight.trend.changePercent)}%</p>
                    {insight.trend.direction === "up" ? (
                      <TrendingUp className="mb-1 text-emerald-300" size={28} />
                    ) : insight.trend.direction === "down" ? (
                      <TrendingDown className="mb-1 text-rose-300" size={28} />
                    ) : (
                      <Minus className="mb-1 text-slate-300" size={28} />
                    )}
                  </div>
                  <p className="mt-2 text-sm text-slate-300">
                    {insight.trend.direction === "up"
                      ? "Increasing"
                      : insight.trend.direction === "down"
                        ? "Decreasing"
                        : "Relatively stable"}
                    {` across ${insight.trend.observations} active listings.`}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Metric title="Recent average" value={`₹${insight.trend.currentAverage}`} />
                  <Metric title="Previous average" value={`₹${insight.trend.previousAverage}`} />
                  <Metric title="Observed minimum" value={`₹${insight.trend.min}`} />
                  <Metric title="Observed maximum" value={`₹${insight.trend.max}`} />
                </div>

                {insight.ai?.marketNote && (
                  <div className="rounded-2xl bg-green-50 p-4 dark:bg-green-950/30">
                    <div className="flex items-center gap-2 text-sm font-black text-green-900 dark:text-green-200">
                      <Leaf size={16} /> AI market note
                    </div>
                    <p className="mt-2 text-sm leading-6 text-green-900/80 dark:text-green-200/80">
                      {insight.ai.marketNote}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-8 rounded-2xl border border-dashed border-slate-200 p-8 text-center text-sm leading-6 text-slate-500 dark:border-slate-700 dark:text-slate-400">
                Select a crop with enough active listings to calculate a direction.
              </div>
            )}

            <div className="mt-5 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
              <ShieldCheck size={16} className="mt-0.5 shrink-0" />
              <span>{insight?.disclaimer || "Verify local mandi rates and field conditions before making a sale or treatment decision."}</span>
            </div>
          </section>
        </div>
      </div>
    </MainLayout>
  );
}

function ResultBlock({ title, text }) {
  return (
    <div className="rounded-xl bg-white p-3 dark:bg-slate-900">
      <p className="text-xs font-black uppercase tracking-wider text-slate-400">{title}</p>
      <p className="mt-1 text-sm leading-6 text-slate-700 dark:text-slate-200">{text || "No additional details were returned."}</p>
    </div>
  );
}

function Metric({ title, value }) {
  return (
    <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-900/70">
      <p className="text-xs font-bold text-slate-400">{title}</p>
      <p className="mt-1 text-lg font-black text-slate-800 dark:text-slate-100">{value}</p>
    </div>
  );
}
