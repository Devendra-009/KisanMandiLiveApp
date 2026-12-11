export default function FarmDetails({ user }) {
  return (
    <div className="rounded-xl bg-white p-6 shadow">
      <h2 className="mb-5 text-xl font-semibold">Farm Information</h2>

      <div className="space-y-4">
        <div className="flex justify-between">
          <span>Farm Name</span>

          <strong>{user?.farmName || "-"}</strong>
        </div>

        <div className="flex justify-between">
          <span>Farm Size</span>

          <strong>
            {user?.farmSize || 0} {user?.farmSizeUnit}
          </strong>
        </div>

        <div className="flex justify-between">
          <span>Farming Type</span>

          <strong>{user?.farmingType}</strong>
        </div>

        <div className="flex justify-between">
          <span>Experience</span>

          <strong>{user?.experience} Years</strong>
        </div>
      </div>
    </div>
  );
}
