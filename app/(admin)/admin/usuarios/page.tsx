import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Search } from "lucide-react";
import { RoleBadges, StatusBadge } from "@/components/admin/RoleBadges";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { SelectField, TextField } from "@/components/ui/Field";
import { Pagination } from "@/components/ui/Pagination";
import { getUsers } from "@/lib/api/users";
import { requireRole } from "@/lib/session";
import { ROLE_LABEL, ROLE_OPTIONS } from "@/lib/validation/profile.schema";
import type { Role } from "@/types/api";

export const metadata: Metadata = { title: "Usuarios" };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const isRole = (v: string): v is Role => (ROLE_OPTIONS as readonly string[]).includes(v);

/**
 * 👤 Santiago — Lista de usuarios (admin).
 * Filtros y página viven en la URL (?search=&role=&page=): el formulario es GET,
 * funciona sin JavaScript y los links se pueden compartir.
 */
export default async function UsersPage({ searchParams }: PageProps<"/admin/usuarios">) {
  await requireRole("admin");
  const params = await searchParams;
  const search = first(params.search).trim();
  const roleParam = first(params.role);
  const role = isRole(roleParam) ? roleParam : undefined;
  const page = Math.max(1, Number(first(params.page)) || 1);

  const result = await getUsers({ page, limit: 10, role, search: search || undefined });

  return (
    <>
      <PageHeader title="Usuarios" subtitle="Asigna roles y activa o desactiva cuentas" />

      <form method="GET" className="mb-4 grid items-end gap-3 sm:grid-cols-[1fr_12rem_auto]" role="search">
        <TextField
          label="Buscar"
          name="search"
          placeholder="Nombre o correo"
          defaultValue={search}
          icon={<Search className="size-4" />}
        />
        <SelectField
          label="Rol"
          name="role"
          defaultValue={role ?? ""}
          options={[
            { value: "", label: "Todos" },
            ...ROLE_OPTIONS.map((r) => ({ value: r, label: ROLE_LABEL[r] })),
          ]}
        />
        <Button type="submit" size="lg">
          Filtrar
        </Button>
      </form>

      {result.data.length === 0 ? (
        <EmptyState title="Sin resultados" description="Ningún usuario coincide con esos filtros." />
      ) : (
        <div className="flex flex-col gap-4">
          {/* Celular: tarjetas (una tabla de 5 columnas no cabe) */}
          <ul aria-label="Lista de usuarios" className="flex flex-col gap-3 md:hidden">
            {result.data.map((u) => (
              <li
                key={u.id}
                className="rounded-card border-line flex flex-col gap-2 border bg-white p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{u.fullName}</p>
                    <p className="text-ink-500 truncate text-xs">{u.email}</p>
                  </div>
                  <StatusBadge isActive={u.isActive} />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <RoleBadges roles={u.roles} />
                  <Link
                    href={`/admin/usuarios/${u.id}`}
                    className="text-brand-700 inline-flex shrink-0 items-center gap-1 text-sm font-semibold"
                    aria-label={`Gestionar a ${u.fullName}`}
                  >
                    Gestionar <ChevronRight className="size-4" aria-hidden />
                  </Link>
                </div>
              </li>
            ))}
          </ul>

          {/* Escritorio: tabla */}
          <div className="rounded-card border-line hidden overflow-x-auto border bg-white shadow-sm md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-line text-ink-500 border-b text-xs uppercase">
                <tr>
                  <th scope="col" className="px-4 py-3">
                    Usuario
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Roles
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Estado
                  </th>
                  <th scope="col" className="px-4 py-3 text-right">
                    EcoPuntos
                  </th>
                  <th scope="col" className="px-4 py-3">
                    <span className="sr-only">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {result.data.map((u) => (
                  <tr key={u.id} className="border-line hover:bg-cream border-b last:border-0">
                    <td className="px-4 py-3">
                      <p className="font-semibold">{u.fullName}</p>
                      <p className="text-ink-500 text-xs">{u.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <RoleBadges roles={u.roles} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge isActive={u.isActive} />
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">{u.ecoPoints}</td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/usuarios/${u.id}`}
                        className="text-brand-700 inline-flex items-center gap-1 font-semibold"
                        aria-label={`Gestionar a ${u.fullName}`}
                      >
                        Gestionar <ChevronRight className="size-4" aria-hidden />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination meta={result.meta} basePath="/admin/usuarios" searchParams={{ search, role }} />
        </div>
      )}
    </>
  );
}
