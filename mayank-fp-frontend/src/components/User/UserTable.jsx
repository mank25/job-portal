import React from "react";

const UserTable = ({ users, onDelete }) => {
  return (
    <table className="w-full border border-gray-200 text-left">
      <thead className="bg-gray-100">
        <tr>
          <th className="py-2 px-4">Name</th>
          <th className="py-2 px-4">Email</th>
          <th className="py-2 px-4">Role</th>
          <th className="py-2 px-4">Skills</th>
          <th className="py-2 px-4">Action</th>
        </tr>
      </thead>
      <tbody>
        {users.map((user) => (
          <tr key={user.id} className="border-t">
            <td className="py-2 px-4">{user.name}</td>
            <td className="py-2 px-4">{user.email}</td>
            <td className="py-2 px-4">{user.role === 1 ? "Recruiter" : "Candidate"}</td>
            <td className="py-2 px-4">{user.skills?.join(", ")}</td>
            <td className="py-2 px-4">
              <button
                onClick={() => onDelete(user.id)}
                className="text-red-500 hover:text-red-700 font-medium cursor-pointer "
              >
                Delete
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default UserTable;
