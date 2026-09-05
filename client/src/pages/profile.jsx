import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import api from "../api/axios";
import {
  User,
  HeartHandshake,
  Mail,
  Briefcase,
  MapPin,
  Tag,
  Phone,
  Calendar,
  Venus,
  UserRound,
  FileText,
  Pencil,
} from "lucide-react";
import EditProfileModal from "../components/EditProfileModal";
import AddSkillForm from "../components/SkillExchange/AddSkillForm";

function Profile() {
  const token = useSelector((state) => state.auth.token);
  const [profile, setProfile] = useState(null);
  const [isEditOpen, setisEditOpen] = useState(false);
  const [showEditSkills, setShowEditSkills] = useState(false);

  useEffect(() => {
    api
      .get("/auth/profile")
      .then((response) => {
        setProfile(response.data.data);
      })
      .catch((error) => console.error(error));
  }, [token]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F3F6F1] px-4 py-8">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-md border border-[#C9D6CD] p-8">
        <div className="flex flex-col items-center">
          <div className="w-20 h-20 rounded-full bg-[#1F4B43] flex items-center justify-center">
            <User className="w-10 h-10 text-[#E8A33D]" />
          </div>

          <p className="mt-4 w-full text-center text-[#E8A33D] text-sm font-medium">
            <span className="inline-flex items-center gap-2 whitespace-nowrap">
              <HeartHandshake className="w-4 h-4 shrink-0" />
              Welcome to SheCircle, {profile?.name}
            </span>
          </p>

          <h2 className="text-3xl font-bold text-[#1A2421] mt-2">
            {profile?.name}
          </h2>

          <p className="text-gray-500">{profile?.email}</p>
        </div>

        <div className="border-t border-[#C9D6CD] my-6"></div>

        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Phone className="w-5 h-5 text-[#1F4B43]" />
            <span>{profile?.phone || "Not added"}</span>
          </div>

          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5 text-[#1F4B43]" />
            <span>{profile?.age ? `${profile.age} years` : "Not added"}</span>
          </div>

          <div className="flex items-center gap-3">
            <UserRound className="w-5 h-5 text-[#1F4B43]" />
            <span>{profile?.gender || "Not added"}</span>
          </div>

          <div className="flex items-center gap-3">
            <Briefcase className="w-5 h-5 text-[#1F4B43]" />
            <span>{profile?.occupation || "Not added"}</span>
          </div>

          <div className="flex items-center gap-3">
            <MapPin className="w-5 h-5 text-[#1F4B43]" />
            <span>{profile?.address || "Not added"}</span>
          </div>
        </div>

        <div className="mt-6">
          <div className="flex items-center gap-2 mb-2">
            <FileText className="w-5 h-5 text-[#1F4B43]" />
            <h3 className="font-semibold text-[#1A2421]">About Me</h3>
          </div>

          <p className="text-sm text-gray-600">
            {profile?.bio || "No bio added yet."}
          </p>
        </div>

        <div className="mt-6">
          <div className="flex items-center gap-2 mb-2">
            <Tag className="w-5 h-5 text-[#1F4B43]" />
            <h3 className="font-semibold text-[#1A2421]">Skills</h3>
          </div>

          <div className="flex flex-wrap gap-2">
            {profile?.skills?.length > 0 ? (
              profile.skills.map((item, index) => (
                <span
                  key={index}
                  className="bg-[#E8A33D]/15 text-[#1F4B43] px-3 py-1 rounded-full text-sm font-medium"
                >
                  {item.skill}
                </span>
              ))
            ) : (
              <span className="text-gray-500 text-sm">No skills added</span>
            )}
          </div>
        </div>

        <div className="mt-6 text-sm text-gray-500">
          Member Since{" "}
          {profile?.joinedDate
            ? new Date(profile.joinedDate).toLocaleDateString()
            : "-"}
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3">
          <button
            onClick={() => setisEditOpen(true)}
            className="w-full bg-[#1F4B43] hover:bg-[#173a34] text-white py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition"
          >
            <Pencil className="w-4 h-4" />
            Edit Profile
          </button>
          <button
            onClick={() => setShowEditSkills(true)}
            className="w-full bg-[#1F4B43] hover:bg-[#173a34] text-white py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition"
          >
            <Tag className="w-4 h-4" />
            Edit Skills
          </button>
        </div>
      </div>
      {showEditSkills && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between p-6 border-b border-[#C9D6CD]">
              <h2 className="text-2xl font-semibold text-[#1A2421]">
                Edit Skills
              </h2>

              <button
                onClick={() => setShowEditSkills(false)}
                className="text-gray-500 hover:text-gray-800 transition"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="p-6">
              <AddSkillForm onSuccess={() => setShowEditSkills(false)} />
            </div>
          </div>
        </div>
      )}
      <EditProfileModal
        isOpen={isEditOpen}
        onClose={() => setisEditOpen(false)}
        profile={profile}
        setProfile={setProfile}
        token={token}
      />
    </div>
  );
}

export default Profile;
