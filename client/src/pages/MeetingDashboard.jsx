import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";
import useCommunityRole from "../hooks/useCommunityRole";

const getStatusLabel = (status) => {
  switch (status) {
    case "scheduled":
      return "SCH";
    case "live":
      return "LIVE";
    case "completed":
      return "DONE";
    case "cancelled":
      return "CANCELLED";
    default:
      return status;
  }
};

function MeetingDashboard() {
  const { communityId } = useParams();
  const navigate = useNavigate();
  const communityRole = useCommunityRole(communityId);

  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [title, setTitle] = useState("");
  const [dateTime, setDateTime] = useState("");
  const [scheduleError, setScheduleError] = useState("");
  const [scheduling, setScheduling] = useState(false);
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [joiningMeetingId, setJoiningMeetingId] = useState(null);

  useEffect(() => {
    setMeetings([]);
    setLoading(true);
    setError("");

    const fetchMeetings = async () => {
      try {
        const response = await api.get("/meetings");

        const allMeetings = response.data.data || [];

        const communityMeetings = allMeetings.filter(
          (meeting) => String(meeting.community) === String(communityId),
        );
        setMeetings(communityMeetings);
      } catch (err) {
        console.error("Failed to fetch meetings:", err);
        setError(err.response?.data?.message || "Failed to load meetings");
      } finally {
        setLoading(false);
      }
    };

    fetchMeetings();
  }, [communityId]);

  if (loading) {
    return <div className="p-6">Loading meetings...</div>;
  }

  if (error) {
    return <div className="p-6 text-red-600">{error}</div>;
  }

  const now = new Date();

  const upcomingMeetings = meetings.filter(
    (meeting) => new Date(meeting.dateTime) >= now,
  );

  const pastMeetings = meetings.filter(
    (meeting) => new Date(meeting.dateTime) < now,
  );

  const handleScheduleMeeting = async (e) => {
    e.preventDefault();

    setScheduleError("");

    if (!title.trim() || !dateTime) {
      setScheduleError("Please enter a title and date/time.");
      return;
    }

    try {
      setScheduling(true);

      await api.post(`/meetings/community/${communityId}`, {
        title: title.trim(),
        dateTime: new Date(dateTime).toISOString(),
      });

      setTitle("");
      setDateTime("");
      setShowScheduleForm(false);

      const response = await api.get("/meetings");
      setMeetings(response.data.data || []);
    } catch (err) {
      console.error("Failed to schedule meeting:", err);

      setScheduleError(
        err.response?.data?.message || "Failed to schedule meeting",
      );
    } finally {
      setScheduling(false);
    }
  };

  const handleJoinMeeting = async (meetingId) => {
    try {
      setJoiningMeetingId(meetingId);

      const response = await api.post(`/meetings/${meetingId}/join`);

      const roomId = response.data.data?.roomId;

      if (roomId) {
        navigate(`/community/${communityId}/meeting/${roomId}`);
      }
    } catch (err) {
      console.error("Failed to join meeting:", err);

      setScheduleError(err.response?.data?.message || "Failed to join meeting");
    } finally {
      setJoiningMeetingId(null);
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#1F4B43]">Meetings</h1>

          <p className="mt-1 text-sm text-gray-500">Community meetings</p>
        </div>

        {communityRole === "admin" && (
          <button
            type="button"
            onClick={() => {
              setScheduleError("");
              setShowScheduleForm((prev) => !prev);
            }}
            className="px-4 py-2 rounded-lg bg-[#1F4B43] text-white text-sm hover:bg-[#163B35]"
          >
            {showScheduleForm ? "Cancel" : "Schedule Meeting"}
          </button>
        )}
      </div>

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-[#1A2421]">
          Upcoming Meetings
        </h2>
        {communityRole === "admin" && showScheduleForm && (
          <form
            onSubmit={handleScheduleMeeting}
            className="mt-6 p-5 border border-[#C9D6CD] rounded-xl bg-white"
          >
            <h2 className="text-lg font-semibold text-[#1A2421]">
              Schedule a Meeting
            </h2>

            <div className="mt-4">
              <label className="block text-sm font-medium text-[#1A2421]">
                Meeting Title
              </label>

              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter meeting title"
                className="mt-1 w-full border border-[#C9D6CD] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F4B43]"
              />
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-[#1A2421]">
                Date & Time
              </label>

              <input
                type="datetime-local"
                value={dateTime}
                onChange={(e) => setDateTime(e.target.value)}
                className="mt-1 w-full border border-[#C9D6CD] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F4B43]"
              />
            </div>

            {scheduleError && (
              <p className="mt-3 text-sm text-red-600">{scheduleError}</p>
            )}

            <button
              type="submit"
              disabled={scheduling}
              className="mt-5 px-4 py-2 rounded-lg bg-[#1F4B43] text-white text-sm disabled:opacity-50"
            >
              {scheduling ? "Scheduling..." : "Create Meeting"}
            </button>
          </form>
        )}
        {upcomingMeetings.length === 0 ? (
          <p className="mt-3 text-sm text-gray-500">No upcoming meetings.</p>
        ) : (
          <div className="mt-4 space-y-4">
            {upcomingMeetings.map((meeting) => (
              <div
                key={meeting._id}
                className="border border-[#C9D6CD] rounded-xl p-5 bg-white"
              >
                <h3 className="text-lg font-semibold text-[#1A2421]">
                  {meeting.title}
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  {new Date(meeting.dateTime).toLocaleString()}
                </p>
                <p className="mt-2 text-sm text-gray-600">
                  Status: {getStatusLabel(meeting.status)}
                </p>
                {(meeting.status === "scheduled" ||
                  meeting.status === "live") && (
                  <button
                    type="button"
                    onClick={() => handleJoinMeeting(meeting._id)}
                    disabled={joiningMeetingId === meeting._id}
                    className="mt-4 px-4 py-2 rounded-lg bg-[#1F4B43] text-white text-sm disabled:opacity-50"
                  >
                    {joiningMeetingId === meeting._id
                      ? "Joining..."
                      : "Join Meeting"}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold text-[#1A2421]">Past Meetings</h2>

        {pastMeetings.length === 0 ? (
          <p className="mt-3 text-sm text-gray-500">No past meetings.</p>
        ) : (
          <div className="mt-4 space-y-4">
            {pastMeetings.map((meeting) => (
              <div
                key={meeting._id}
                className="border border-[#C9D6CD] rounded-xl p-5 bg-white"
              >
                <h3 className="text-lg font-semibold text-[#1A2421]">
                  {meeting.title}
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  {new Date(meeting.dateTime).toLocaleString()}
                </p>

                <p className="mt-2 text-sm">Status: {meeting.status}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
export default MeetingDashboard;
