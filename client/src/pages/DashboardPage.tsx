import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FileText, Loader2, Plus, Trash2, UploadCloud } from "lucide-react";
import AppHeader from "../components/AppHeader";
import CreateResumeModal from "../components/CreateResumeModal";
import { apiCreateResume, apiDeleteResume, apiListResumes } from "../lib/api";
import { useAuth } from "../lib/auth";
import { accentTint, templateById } from "../lib/templates";
import type { ResumeSummary } from "../lib/resumeStore";

function errorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);
  const [resumes, setResumes] = useState<ResumeSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const uploadRef = useRef<HTMLInputElement>(null);

  const loadResumes = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setResumes(await apiListResumes());
    } catch (loadError) {
      setError(errorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadResumes();
  }, [loadResumes]);

  const openResume = (id: string) => navigate(`/editor/${id}`);

  const handleCreate = async (title: string) => {
    const resume = await apiCreateResume(title);
    setResumes((current) => [resume, ...current]);
    setModalOpen(false);
    navigate(`/editor/${resume.id}`);
  };

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;

    const title = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();
    setError("");

    try {
      const resume = await apiCreateResume(title || "Uploaded Resume");
      setResumes((current) => [resume, ...current]);
      navigate(`/editor/${resume.id}`);
    } catch (uploadError) {
      setError(errorMessage(uploadError));
    } finally {
      if (uploadRef.current) uploadRef.current.value = "";
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    setError("");
    try {
      await apiDeleteResume(id);
      setResumes((current) => current.filter((resume) => resume.id !== id));
    } catch (deleteError) {
      setError(errorMessage(deleteError));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <AppHeader />

      <main className="mx-auto w-full max-w-[1108px] px-4 pb-16 pt-[28px] sm:px-6">
        <div className="flex items-start gap-[13px]">
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="flex h-[168px] flex-1 basis-0 flex-col items-center justify-center gap-[13px] rounded-[6px] border border-dashed border-[#d6d6d9] bg-white transition hover:border-[#b9b9bf] hover:bg-[#fcfcfc] sm:w-[129px] sm:flex-none sm:basis-auto"
          >
            <span className="grid h-10 w-10 place-items-center rounded-full bg-[#7209b7] text-white">
              <Plus className="h-5 w-5" strokeWidth={2.2} />
            </span>
            <span className="text-[12.5px] font-medium text-[#27272a]">
              Create Resume
            </span>
          </button>

          <button
            type="button"
            onClick={() => uploadRef.current?.click()}
            className="flex h-[168px] flex-1 basis-0 flex-col items-center justify-center gap-[13px] rounded-[6px] border border-dashed border-[#d6d6d9] bg-white transition hover:border-[#b9b9bf] hover:bg-[#fcfcfc] sm:w-[129px] sm:flex-none sm:basis-auto"
          >
            <span className="grid h-10 w-10 place-items-center rounded-full bg-[#f72585] text-white">
              <UploadCloud className="h-[19px] w-[19px]" strokeWidth={2.1} />
            </span>
            <span className="text-[12.5px] font-medium text-[#27272a]">
              Upload Existing
            </span>
          </button>

          <input
            ref={uploadRef}
            type="file"
            accept=".pdf,.doc,.docx,.txt"
            className="hidden"
            onChange={(event) => void handleUpload(event.target.files?.[0])}
          />
        </div>

        <div className="mt-[23px] w-[270px] border-t border-[#e4e4e7]" />

        {error && (
          <div
            role="alert"
            className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-[12px] leading-[17px] text-[#b91c1c]"
          >
            <span className="flex-1">{error}</span>
            <button
              type="button"
              onClick={() => void loadResumes()}
              className="font-medium underline underline-offset-2 hover:text-[#991b1b]"
            >
              Retry
            </button>
          </div>
        )}

        {loading && (
          <p className="mt-9 flex items-center gap-2 text-[12.5px] text-[#71717a]">
            <Loader2 className="h-4 w-4 animate-spin text-[#7209b7]" />
            Loading your resumes...
          </p>
        )}

        {!loading && resumes.length > 0 && (
          <section className="mt-9">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[14px] font-semibold text-[#18181b]">
                Your resumes
              </h2>
              {user && (
                <p className="text-[11px] text-[#a1a1aa]">
                  <span className="font-medium capitalize text-[#71717a]">
                    {user.plan} plan
                  </span>{" "}
                  ·{" "}
                  {user.aiCredits < 0
                    ? "Unlimited AI credits"
                    : `${user.aiCredits} AI credits left`}
                </p>
              )}
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {resumes.map((resume) => (
                <article
                  key={resume.id}
                  className="group relative flex h-[148px] cursor-pointer flex-col justify-between rounded-[10px] border border-[#e6e6e9] bg-white p-4 transition hover:border-[#cfcfd4] hover:shadow-[0_6px_20px_rgba(17,24,39,0.06)]"
                  onClick={() => openResume(resume.id)}
                >
                  <div className="flex items-start justify-between">
                    <span
                      className="grid h-9 w-9 place-items-center rounded-[7px]"
                      style={{
                        backgroundColor: accentTint(resume.accent, 0.12),
                        color: resume.accent,
                      }}
                    >
                      <FileText className="h-[18px] w-[18px]" strokeWidth={1.8} />
                    </span>
                    <button
                      type="button"
                      aria-label={`Delete ${resume.title}`}
                      disabled={deletingId === resume.id}
                      onClick={(event) => {
                        event.stopPropagation();
                        void handleDelete(resume.id);
                      }}
                      className="grid h-8 w-8 place-items-center rounded-md text-[#a1a1aa] opacity-0 transition hover:bg-[#fef2f2] hover:text-[#dc2626] group-hover:opacity-100 focus-visible:opacity-100 disabled:cursor-not-allowed"
                    >
                      {deletingId === resume.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" strokeWidth={1.8} />
                      )}
                    </button>
                  </div>
                  <div>
                    <h3 className="truncate text-[13.5px] font-semibold text-[#18181b]">
                      {resume.title}
                    </h3>
                    <p className="mt-1 text-[11.5px] text-[#71717a]">
                      {templateById(resume.template).name} template · Edited{" "}
                      {new Date(resume.updatedAt).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>

      <CreateResumeModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreate={handleCreate}
      />
    </div>
  );
}
