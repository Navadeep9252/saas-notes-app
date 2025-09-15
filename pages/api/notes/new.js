import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import { useState } from "react";
import AuthGuard from "../../components/AuthGuard";
import NoteForm from "../../components/NoteForm";

export default function NewNote() {
  const { data: session } = useSession();
  const router = useRouter();
  const [error, setError] = useState("");

  const handleSubmit = async (noteData) => {
    try {
      const response = await fetch("/api/notes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(noteData),
      });

      if (response.ok) {
        router.push("/");
      } else {
        const data = await response.json();
        setError(data.error || "Failed to create note");
      }
    } catch (error) {
      setError("Failed to create note");
    }
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-100">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Create New Note</h1>
            <button
              onClick={() => router.push("/")}
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          <div className="bg-white shadow rounded-lg p-6">
            <NoteForm onSubmit={handleSubmit} />
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}