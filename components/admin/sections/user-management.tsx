"use client";

import { useState } from "react";
import { Plus, Trash2, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/hooks/useTranslation";

interface GroupRole {
  groupId: number;
  groupName: string;
  role: "admin" | "editor" | "viewer";
  roleHistory?: Array<{
    role: "admin" | "editor" | "viewer";
    changedAt: string;
    changedBy: string;
  }>;
}

interface User {
  id: number;
  name: string;
  email: string;
  groups: GroupRole[];
  isSystemAdmin?: boolean;
  status: "active" | "inactive";
  joinedDate: string;
}

export function UserManagement() {
  const { t, tGroup, tTime } = useTranslation();
  const [confirmRemove, setConfirmRemove] = useState<{ userId: number | null }>(
    { userId: null }
  );
  // Placeholder groups and users
  const [groups, setGroups] = useState([
    { id: 1, name: "Engineering" },
    { id: 2, name: "Sales" },
    { id: 3, name: "HR" },
  ]);
  const [users, setUsers] = useState<User[]>([
    {
      id: 1,
      name: "Alice Johnson",
      email: "alice@company.com",
      groups: [
        { groupId: 1, groupName: "Engineering", role: "admin" },
        { groupId: 2, groupName: "Sales", role: "viewer" },
      ],
      isSystemAdmin: true,
      status: "active",
      joinedDate: "60 days ago",
    },
    {
      id: 2,
      name: "Bob Smith",
      email: "bob@company.com",
      groups: [{ groupId: 1, groupName: "Engineering", role: "editor" }],
      status: "active",
      joinedDate: "45 days ago",
    },
    {
      id: 3,
      name: "Carol White",
      email: "carol@company.com",
      groups: [{ groupId: 3, groupName: "HR", role: "viewer" }],
      status: "active",
      joinedDate: "30 days ago",
    },
  ]);

  const handleRemoveUser = (userId: number) => {
    setUsers((prev) => prev.filter((user) => user.id !== userId));
    setConfirmRemove({ userId: null });
  };

  const [showRoleHistory, setShowRoleHistory] = useState<{
    userId: number | null;
  }>({ userId: null });
  const [showChangeRole, setShowChangeRole] = useState<{
    userId: number | null;
  }>({ userId: null });
  // Dummy current admin for 'changedBy' field
  const currentAdmin = "AdminUser";

  // Change role handler
  // Change role for a user in a specific group
  const handleChangeGroupRole = (
    userId: number,
    groupId: number,
    newRole: "admin" | "editor" | "viewer"
  ) => {
    setUsers((prev) =>
      prev.map((user) => {
        if (user.id !== userId) return user;
        const group = groups.find((g) => g.id === groupId);
        if (!group) return user;
        const existing = user.groups.find((g) => g.groupId === groupId);
        if (existing) {
          return {
            ...user,
            groups: user.groups.map((g) =>
              g.groupId === groupId
                ? {
                    ...g,
                    role: newRole,
                    roleHistory: [
                      {
                        role: newRole,
                        changedAt: new Date().toLocaleString(),
                        changedBy: currentAdmin,
                      },
                      ...(g.roleHistory || [
                        {
                          role: g.role,
                          changedAt: user.joinedDate,
                          changedBy: "System",
                        },
                      ]),
                    ],
                  }
                : g
            ),
          };
        } else {
          // Add new group role
          return {
            ...user,
            groups: [
              ...user.groups,
              {
                groupId: group.id,
                groupName: group.name,
                role: newRole,
                roleHistory: [
                  {
                    role: newRole,
                    changedAt: new Date().toLocaleString(),
                    changedBy: currentAdmin,
                  },
                ],
              },
            ],
          };
        }
      })
    );
  };

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    groups: [] as GroupRole[],
    isSystemAdmin: false,
  });
  const [newGroupName, setNewGroupName] = useState("");

  const handleAddUser = () => {
    if (formData.name && formData.email && formData.groups.length > 0) {
      setUsers([
        ...users,
        {
          id: users.length + 1,
          ...formData,
          status: "active",
          joinedDate: "Just now",
        },
      ]);
      setFormData({ name: "", email: "", groups: [], isSystemAdmin: false });
      setShowForm(false);
    }
  };

  // Add new group
  const handleAddGroup = () => {
    if (newGroupName.trim()) {
      setGroups([
        ...groups,
        { id: groups.length + 1, name: newGroupName.trim() },
      ]);
      setNewGroupName("");
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-red-500/20 text-red-700";
      case "editor":
        return "bg-blue-500/20 text-blue-700";
      case "viewer":
        return "bg-gray-500/20 text-gray-700";
      default:
        return "bg-gray-500/20 text-gray-700";
    }
  };

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {t("userManagement")}
          </h1>
          <p className="text-muted-foreground mt-1">{t("manageTeamMembers")}</p>
        </div>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="gap-2 bg-primary hover:bg-primary/90"
        >
          <Plus size={18} />
          {t("addUser")}
        </Button>
      </div>

      {showForm && (
        <div className="bg-card border border-border rounded-lg p-6 mb-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                {t("name")}
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder={t("fullName")}
                className="w-full px-4 py-2 rounded-lg bg-background border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                {t("email")}
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                placeholder="user@company.com"
                className="w-full px-4 py-2 rounded-lg bg-background border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              {t("groupsRoles")}
            </label>
            {groups.map((group) => (
              <div key={group.id} className="flex items-center gap-2 mb-2">
                <span className="font-medium text-foreground">
                  {tGroup(group.name)}
                </span>
                <select
                  value={
                    formData.groups.find((g) => g.groupId === group.id)?.role ||
                    ""
                  }
                  onChange={(e) => {
                    const role = e.target.value as
                      | "admin"
                      | "editor"
                      | "viewer";
                    setFormData((prev) => {
                      const otherGroups = prev.groups.filter(
                        (g) => g.groupId !== group.id
                      );
                      return {
                        ...prev,
                        groups: role
                          ? [
                              ...otherGroups,
                              {
                                groupId: group.id,
                                groupName: group.name,
                                role,
                              },
                            ]
                          : otherGroups,
                      };
                    });
                  }}
                  className="px-2 py-1 rounded border"
                >
                  <option value="">{t("none")}</option>
                  <option value="viewer">{t("viewer")}</option>
                  <option value="editor">{t("editor")}</option>
                  <option value="admin">{t("admin")}</option>
                </select>
              </div>
            ))}
            <div className="flex items-center gap-2 mt-2">
              <input
                type="text"
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                placeholder={t("newGroupName")}
                className="px-2 py-1 rounded border"
              />
              <Button
                onClick={handleAddGroup}
                size="sm"
                className="gap-2 bg-primary text-white"
              >
                <Plus size={14} /> {t("addNewGroup")}
              </Button>
            </div>
          </div>
          <div className="flex gap-2 items-center mt-2">
            <input
              type="checkbox"
              checked={formData.isSystemAdmin}
              onChange={(e) =>
                setFormData({ ...formData, isSystemAdmin: e.target.checked })
              }
              id="system-admin"
            />
            <label
              htmlFor="system-admin"
              className="text-sm font-medium text-foreground"
            >
              {t("systemAdminFullAccess")}
            </label>
          </div>
          <div className="flex gap-2 justify-end">
            <Button
              variant="outline"
              onClick={() => setShowForm(false)}
              className="bg-transparent"
            >
              {t("cancel")}
            </Button>
            <Button
              onClick={handleAddUser}
              className="bg-primary hover:bg-primary/90"
            >
              {t("addUser")}
            </Button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {users.map((user) => (
          <div
            key={user.id}
            className="bg-card border border-border rounded-lg p-6"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-semibold text-foreground text-lg">
                  {user.name}
                </h3>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
              <span
                className={`text-xs px-2 py-1 rounded-full ${
                  user.status === "active"
                    ? "bg-green-500/20 text-green-700"
                    : "bg-gray-500/20 text-gray-700"
                }`}
              >
                {user.status === "active"
                  ? `● ${t("active")}`
                  : `● ${t("inactive")}`}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4 pb-4 border-b border-border">
              <div>
                <p className="text-xs text-muted-foreground">
                  {t("groupsRoles")}
                </p>
                {user.groups.map((g) => (
                  <span
                    key={g.groupId}
                    className={`text-xs px-2 py-1 rounded-full inline-block mt-1 ${getRoleColor(
                      g.role
                    )}`}
                  >
                    {tGroup(g.groupName)}:{" "}
                    {g.role === "admin"
                      ? t("admin")
                      : g.role === "editor"
                      ? t("editor")
                      : t("viewer")}
                  </span>
                ))}
                {user.isSystemAdmin && (
                  <span className="text-xs px-2 py-1 rounded-full inline-block mt-1 bg-yellow-500/20 text-yellow-700">
                    {t("systemAdmin")}
                  </span>
                )}
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{t("joined")}</p>
                <p className="text-sm font-medium text-foreground">
                  {tTime(user.joinedDate)}
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="gap-2 bg-transparent"
                onClick={() => setShowChangeRole({ userId: user.id })}
              >
                <Shield size={16} />
                {t("changeRole")}
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="gap-2 bg-muted ml-2"
                onClick={() => setShowRoleHistory({ userId: user.id })}
              >
                🕑 {t("roleHistory")}
              </Button>
              {/* Change Role Modal */}
              {showChangeRole.userId === user.id && (
                <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
                  <div className="bg-white rounded-lg p-6 shadow-lg min-w-[350px]">
                    <h4 className="font-semibold mb-4">
                      {t("changeRoleFor")} {user.name}
                    </h4>
                    {groups.map((group) => {
                      const userGroup = user.groups.find(
                        (g) => g.groupId === group.id
                      );
                      return (
                        <div key={group.id} className="mb-4">
                          <div className="font-medium mb-2">
                            {tGroup(group.name)}
                          </div>
                          <div className="flex gap-2">
                            {["admin", "editor", "viewer"].map((role) => (
                              <Button
                                key={role}
                                variant={
                                  userGroup?.role === role
                                    ? "default"
                                    : "outline"
                                }
                                onClick={() =>
                                  handleChangeGroupRole(
                                    user.id,
                                    group.id,
                                    role as "admin" | "editor" | "viewer"
                                  )
                                }
                                disabled={userGroup?.role === role}
                              >
                                {role === "admin"
                                  ? t("admin")
                                  : role === "editor"
                                  ? t("editor")
                                  : t("viewer")}
                              </Button>
                            ))}
                            <Button
                              key="none"
                              variant={!userGroup ? "default" : "outline"}
                              onClick={() => {
                                setUsers((prev) =>
                                  prev.map((u) =>
                                    u.id === user.id
                                      ? {
                                          ...u,
                                          groups: u.groups.filter(
                                            (g) => g.groupId !== group.id
                                          ),
                                        }
                                      : u
                                  )
                                );
                              }}
                              disabled={!userGroup}
                            >
                              {t("none")}
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                    {/* Add new group input for system admin */}
                    {user.isSystemAdmin && (
                      <div className="flex items-center gap-2 mt-4">
                        <input
                          type="text"
                          value={newGroupName}
                          onChange={(e) => setNewGroupName(e.target.value)}
                          placeholder={t("newGroupName")}
                          className="px-2 py-1 rounded border"
                        />
                        <Button
                          onClick={handleAddGroup}
                          size="sm"
                          className="gap-2 bg-primary text-white"
                        >
                          <Plus size={14} /> {t("addNewGroup")}
                        </Button>
                      </div>
                    )}
                    <Button
                      variant="ghost"
                      onClick={() => setShowChangeRole({ userId: null })}
                    >
                      {t("close")}
                    </Button>
                  </div>
                </div>
              )}

              {/* Role History Modal */}
              {showRoleHistory.userId === user.id && (
                <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
                  <div className="bg-white rounded-lg p-6 shadow-lg min-w-[350px] max-h-[70vh] overflow-y-auto">
                    <h4 className="font-semibold mb-4">
                      {t("roleHistory")} - {user.name}
                    </h4>
                    {user.groups.map((g) => (
                      <div key={g.groupId} className="mb-4">
                        <div className="font-medium mb-2">
                          {tGroup(g.groupName)}
                        </div>
                        <ul className="space-y-2">
                          {(
                            g.roleHistory || [
                              {
                                role: g.role,
                                changedAt: user.joinedDate,
                                changedBy: "System",
                              },
                            ]
                          ).map((entry: any, idx: number) => (
                            <li key={idx} className="border-b pb-2">
                              <div className="flex justify-between items-center">
                                <span
                                  className={`text-xs px-2 py-1 rounded-full ${getRoleColor(
                                    entry.role
                                  )}`}
                                >
                                  {entry.role === "admin"
                                    ? t("admin")
                                    : entry.role === "editor"
                                    ? t("editor")
                                    : t("viewer")}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {tTime(entry.changedAt)}
                                </span>
                              </div>
                              <div className="text-xs text-muted-foreground mt-1">
                                {t("changedBy")}: {entry.changedBy}
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                    <Button
                      variant="ghost"
                      onClick={() => setShowRoleHistory({ userId: null })}
                      className="mt-4"
                    >
                      {t("close")}
                    </Button>
                  </div>
                </div>
              )}
              <Button
                variant="outline"
                size="sm"
                className="gap-2 text-destructive hover:text-destructive bg-transparent ml-auto"
                onClick={() => setConfirmRemove({ userId: user.id })}
              >
                <Trash2 size={16} />
                {t("remove")}
              </Button>
              {/* Remove User Confirmation Dialog */}
              {confirmRemove.userId === user.id && (
                <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
                  <div className="bg-white rounded-lg p-6 shadow-lg min-w-[300px]">
                    <h4 className="font-semibold mb-4">
                      {t("remove")} {user.name}?
                    </h4>
                    <p className="mb-4 text-sm text-muted-foreground">
                      {t("confirmRemoveUser")}
                    </p>
                    <div className="flex gap-2 justify-end">
                      <Button
                        variant="outline"
                        onClick={() => setConfirmRemove({ userId: null })}
                      >
                        {t("cancel")}
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={() => handleRemoveUser(user.id)}
                      >
                        {t("remove")}
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
