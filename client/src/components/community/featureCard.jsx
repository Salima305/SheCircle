function FeatureCard({ title, description, icon: Icon, available, onClick }) {
  return (
    <div
      onClick={available ? onClick : undefined}
      className={`border rounded-2xl p-6 transition-all cursor-pointer
      ${
        available
          ? "bg-white hover:shadow-lg hover:border-indigo-500"
          : "bg-gray-100 opacity-70 cursor-not-allowed"
      }`}
    >
      <div className="flex items-center gap-3 mb-4">
        <Icon className="text-indigo-600" size={28} />

        <h3 className="text-lg font-semibold">{title}</h3>
      </div>

      <p className="text-gray-600 mb-4">{description}</p>

      <span
        className={`text-sm font-medium ${
          available ? "text-green-600" : "text-gray-500"
        }`}
      >
        {available ? "Available" : "Coming Soon"}
      </span>
    </div>
  );
}

export default FeatureCard;
