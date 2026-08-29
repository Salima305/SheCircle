import { X } from "lucide-react";
import { useState, useEffect } from "react";
import api from "../api/axios";

function EditProfileModal(props) {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    age: "",
    gender: "",
    occupation: "",
    address: "",
    bio: "",
  });

  useEffect(() => {
    if (props.profile) {
      setFormData({
        name: props.profile.name || "",
        phone: props.profile.phone || "",
        age: props.profile.age || "",
        gender: props.profile.gender || "",
        occupation: props.profile.occupation || "",
        address: props.profile.address || "",
        bio: props.profile.bio || "",
      });
    }
  }, [props.profile]);

  const handleSave = async () => {
    try {
      const payload = { ...formData, skills: skillsArray };

      const response = await api.put("/auth/profile", payload);

      props.setProfile((previousProfile) => ({
        ...previousProfile,
        ...response.data.data,
      }));
      props.onClose(response.data.data);
    } catch (error) {
      console.error("Update failed:", error);
    }
  };

  if (!props.isOpen) {
    return null;
  }
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-2xl w-full max-w-md">
        <h2 className="text-xl font-semibold mb-4">Edit Profile</h2>
        <label>Name</label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="w-full border p-2 rounded-lg mt-1 mb-1"
        />
        <label>Phone</label>
        <input
          type="text"
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          className="w-full border p-2 rounded-lg mt-1 mb-1"
        />
        <label>Age</label>
        <input
          type="text"
          value={formData.age}
          onChange={(e) => setFormData({ ...formData, age: e.target.value })}
          className="w-full border p-2 rounded-lg mt-1 mb-1"
        />
        <label>Gender</label>
        <select
          value={formData.gender}
          onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
          className="w-full border p-2 rounded-lg mt-1 mb-1"
        >
          <option value="">Select gender</option>
          <option value="Female">Female</option>
          <option value="Male">Male</option>
          <option value="Other">Other</option>
        </select>
        <label>Occupation</label>
        <input
          type="text"
          value={formData.occupation}
          onChange={(e) =>
            setFormData({ ...formData, occupation: e.target.value })
          }
          className="w-full border p-2 rounded-lg mt-1 mb-1"
        />
        <label>Address</label>
        <input
          type="text"
          value={formData.address}
          onChange={(e) =>
            setFormData({ ...formData, address: e.target.value })
          }
          className="w-full border p-2 rounded-lg mt-1 mb-1"
        />

        <label>Bio</label>
        <textarea
          value={formData.bio}
          onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
          className="w-full border p-2 rounded-lg mt-1 mb-1"
        />
        <button
          onClick={handleSave}
          className="bg-[#1F4B43] text-white px-4 py-2 rounded-lg"
        >
          Save Changes
        </button>
        <button
          onClick={props.onClose}
          className="bg-[#1F4B43] text-white px-4 py-2 rounded-lg ml-1"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

export default EditProfileModal;
