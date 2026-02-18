"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, TestTube } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/hooks/useTranslation";
import { getConnectedDatabases } from "@/lib/databricks";

interface DataSource {
  id: string;
  name: string;
  catalog_name: string;
  owner: string;
  comment?: string;
  created_at: number;
  status: "connected" | "disconnected";
}

export function DataSourceConfig() {
  const { t } = useTranslation();
  const [dataSources, setDataSources] = useState<DataSource[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    type: "PostgreSQL",
    host: "",
  });

  const handleAdd = () => {
    // This is currently a mock for adding, we can link it to an API later if needed
    if (formData.name && formData.host) {
      const newSource: DataSource = {
        id: Math.random().toString(36).substr(2, 9),
        name: formData.name,
        catalog_name: "manual_entry",
        owner: "user",
        created_at: Date.now(),
        status: "disconnected",
      };
      setDataSources([...dataSources, newSource]);
      setFormData({ name: "", type: "PostgreSQL", host: "" });
      setShowForm(false);
    }
  };

  useEffect(() => {
    const fetchDatabases = async () => {
      try {
        setIsLoading(true);
        const response = await getConnectedDatabases();
        if (response && response.schemas) {
          const mappedSources: DataSource[] = response.schemas.map(
            (schema: any) => ({
              id: schema.schema_id,
              name: schema.name,
              catalog_name: schema.catalog_name,
              owner: schema.owner,
              comment: schema.comment,
              created_at: schema.created_at,
              status: "connected",
            }),
          );
          setDataSources(mappedSources);
        }
      } catch (error) {
        console.error("Error fetching databases:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDatabases();
  }, []);

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {t("dataSources")}
          </h1>
          <p className="text-muted-foreground mt-1">
            {t("connectAndManageDataSources")}
          </p>
        </div>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="gap-2 bg-primary hover:bg-primary/90"
        >
          <Plus size={18} />
          {t("addSource")}
        </Button>
      </div>

      {showForm && (
        <div className="bg-card border border-border rounded-lg p-6 mb-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                {t("sourceName")}
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="e.g., Production DB"
                className="w-full px-4 py-2 rounded-lg bg-background border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                {t("type")}
              </label>
              <select
                value={formData.type}
                onChange={(e) =>
                  setFormData({ ...formData, type: e.target.value })
                }
                className="w-full px-4 py-2 rounded-lg bg-background border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option>PostgreSQL</option>
                <option>MySQL</option>
                <option>Snowflake</option>
                <option>BigQuery</option>
                <option>Redshift</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              {t("hostConnectionString")}
            </label>
            <input
              type="text"
              value={formData.host}
              onChange={(e) =>
                setFormData({ ...formData, host: e.target.value })
              }
              placeholder="e.g., db.example.com"
              className="w-full px-4 py-2 rounded-lg bg-background border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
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
              onClick={handleAdd}
              className="bg-primary hover:bg-primary/90"
            >
              {t("addSource")}
            </Button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {isLoading ? (
          <div className="text-center py-10 text-muted-foreground">
            Loading data sources...
          </div>
        ) : dataSources.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">
            No data sources found.
          </div>
        ) : (
          dataSources.map((source) => (
            <div
              key={source.id}
              className="bg-card border border-border rounded-lg p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-foreground text-lg">
                    {source.name}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {source.catalog_name}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${
                      source.status === "connected"
                        ? "bg-green-500/20 text-green-700"
                        : "bg-gray-500/20 text-gray-700"
                    }`}
                  >
                    {source.status === "connected"
                      ? `● ${t("connected")}`
                      : `● ${t("disconnected")}`}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-destructive hover:text-destructive bg-transparent"
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              </div>

              <div className="flex justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Owner</p>
                  <p className="text-sm font-medium text-foreground">
                    {source.owner}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground text-right">
                    Created At
                  </p>
                  <p className="text-sm font-medium text-foreground text-right">
                    {new Date(source.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
