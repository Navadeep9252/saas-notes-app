import { useSession } from "next-auth/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import AuthGuard from "../components/AuthGuard";

export default function Home() {
  const { data: session } = useSession();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (session) {
      fetchNotes();
    }
  }, [session]);

  const fetchNotes = async () => {
    try {
      const response = await fetch("/api/notes");
      if (response.ok) {
        const data = await response.json();
        setNotes(data);
      } else {
        setError("Failed to fetch notes");
      }
    } catch (error) {
      setError("Failed to fetch notes");
    } finally {
      setLoading(false);
    }
  };

  const deleteNote = async (id) => {
    try {
      const response = await fetch(`/api/notes/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setNotes(notes.filter(note => note.id !== id));
      } else {
        setError("Failed to delete note");
      }
    } catch (error) {
      setError("Failed to delete note");
    }
  };

  const upgradeTenant = async () => {
    try {
      const response = await fetch(`/api/tenants/${session.user.tenant.slug}/upgrade`, {
        method: "POST",
      });

      if (response.ok) {
        alert("Tenant upgraded to Pro plan!");
        window.location.reload();
      } else {
        const data = await response.json();
        setError(data.error || "Failed to upgrade tenant");
      }
    } catch (error) {
      setError("Failed to upgrade tenant");
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <h1 className="text-3xl font-bold text-gray-900">Notes</h1>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-700">
                Welcome, {session.user.email} ({session.user.role})
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                {session.user.tenant.name} ({session.user.tenant.plan})
              </span>
              <Link
                href="/notes/new"
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
              >
                New Note
              </Link>
              <button
                onClick={() => signOut()}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-gray-600 hover:bg-gray-700"
              >
                Sign Out
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          {session.user.tenant.plan === "Free" && notes.length >= 3 && (
            <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded mb-4">
              <p>You've reached the limit of 3 notes on the Free plan.</p>
              {session.user.role === "Admin" ? (
                <button
                  onClick={upgradeTenant}
                  className="mt-2 inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-yellow-600 hover:bg-yellow-700"
                >
                  Upgrade to Pro
                </button>
              ) : (
                <p>Contact your admin to upgrade to the Pro plan.</p>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {notes.map((note) => (
              <div key={note.id} className="bg-white overflow-hidden shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg font-medium text-gray-900">{note.title}</h3>
                  <p className="mt-1 text-sm text-gray-500">{note.content}</p>
                  <div className="mt-4 flex justify-between items-center">
                    <span className="text-xs text-gray-400">
                      Created by {note.author.name}
                    </span>
                    <div className="flex space-x-2">
                      <Link
                        href={`/notes/${note.id}`}
                        className="text-blue-600 hover:text-blue-800 text-sm"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => deleteNote(note.id)}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {notes.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">No notes yet. Create your first note!</p>
            </div>
          )}
        </div>
      </div>
    </AuthGuard>
  );
}