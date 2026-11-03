"use client";

import { Activity, CircleAlert, RefreshCw, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { buscarUsuarioLogado, listarAuditoria } from "../../Services/api";
import type { AuditAction, AuditLog } from "../../types/audit";

const actionLabels: Record<AuditAction, string> = {
  CREATION: "Criação",
  UPDATE: "Atualização",
  DELETE: "Exclusão",
};

const previewRecords: AuditLog[] = [
  {
    id: 14,
    productName: 'Monitor UltraWide 34"',
    action: "DELETE",
    auditType: "PRODUCT",
    auditId: 42,
    performedBy: {
      userName: "Marina Costa",
      cargo: "ADMIN",
      email: "marina@techstore.com",
    },
    reason: "Produto descontinuado pelo fornecedor.",
    createdAt: "2026-11-03T13:42:00",
  },
  {
    id: 13,
    productName: "Teclado Mecânico K87",
    action: "CREATION",
    auditType: "PRODUCT",
    auditId: 41,
    performedBy: {
      userName: "Rafael Lima",
      cargo: "ADMIN",
      email: "rafael@techstore.com",
    },
    reason: "Novo produto adicionado ao catálogo.",
    createdAt: "2026-11-03T11:18:00",
  },
  {
    id: 12,
    productName: "Mouse Sem Fio Pro",
    action: "UPDATE",
    auditType: "PRODUCT",
    auditId: 38,
    performedBy: {
      userName: "Marina Costa",
      cargo: "ADMIN",
      email: "marina@techstore.com",
    },
    reason: "Descrição e valor revisados.",
    createdAt: "2026-11-02T16:05:00",
  },
];

function formatarData(data: string) {
  const date = new Date(data);
  if (Number.isNaN(date.getTime())) return "Data indisponível";

  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default function AuditoriaAdmin() {
  const [registros, setRegistros] = useState<AuditLog[]>([]);
  const [busca, setBusca] = useState("");
  const [acao, setAcao] = useState<"TODAS" | AuditAction>("TODAS");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [autorizado, setAutorizado] = useState(false);
  const [modoPreview, setModoPreview] = useState(false);
  const router = useRouter();

  const carregarRegistros = useCallback(async () => {
    setCarregando(true);
    setErro(null);

    try {
      const usuario = await buscarUsuarioLogado();
      if (usuario.cargo !== "ADMIN") {
        router.replace("/");
        return;
      }

      setAutorizado(true);
      const data = await listarAuditoria();
      setRegistros(data);
    } catch (error) {
      setErro(
        (error as Error).message || "Não foi possível carregar a auditoria.",
      );
    } finally {
      setCarregando(false);
    }
  }, [router]);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("preview") === "1") {
      setModoPreview(true);
      setAutorizado(true);
      setRegistros(previewRecords);
      setCarregando(false);
      return;
    }

    if (!localStorage.getItem("token")) {
      router.replace("/login");
      return;
    }

    void carregarRegistros();
  }, [carregarRegistros, router]);

  const registrosFiltrados = registros
    .filter((registro) => acao === "TODAS" || registro.action === acao)
    .filter((registro) => {
      const termo = busca.trim().toLocaleLowerCase("pt-BR");
      if (!termo) return true;

      return [
        registro.productName,
        registro.performedBy?.userName,
        registro.performedBy?.email,
        registro.reason,
        String(registro.auditId),
      ]
        .filter(Boolean)
        .some((valor) => valor.toLocaleLowerCase("pt-BR").includes(termo));
    })
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

  const exclusoes = registros.filter(
    (registro) => registro.action === "DELETE",
  ).length;
  const criacoes = registros.filter(
    (registro) => registro.action === "CREATION",
  ).length;

  if (!autorizado && !carregando) return null;

  return (
    <main className="min-h-screen bg-[#F3F5F7] py-10 text-[#182230] transition-colors md:py-14 dark:bg-[#0B0D12] dark:text-[#EFF2F6]">
      <div className="mx-auto max-w-335 px-4 md:px-6">
        <header className="border-b border-[#D8DEE7] pb-6 dark:border-[#252B36]">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#68778A] md:text-xs dark:text-[#8D99AA]">
            Painel administrativo / registros
          </p>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-inter text-3xl font-bold text-[#182230] md:text-4xl dark:text-[#F4F6F8]">
                Auditoria
              </h1>
              <p className="mt-2 max-w-xl font-inter text-sm text-[#667085] dark:text-[#A0AAB8]">
                Histórico de alterações feitas no catálogo da TechStore.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (modoPreview) {
                  setRegistros(previewRecords);
                  return;
                }
                void carregarRegistros();
              }}
              disabled={carregando && !modoPreview}
              className="flex h-10 items-center gap-2 border border-[#CDD5DF] bg-white px-4 font-inter text-sm font-semibold text-[#252B3A] transition hover:border-[#AAB2C0] disabled:cursor-wait disabled:opacity-60 dark:border-[#343D4B] dark:bg-[#151922] dark:text-[#E2E7EE] dark:hover:border-[#596577]"
            >
              <RefreshCw
                size={15}
                className={carregando ? "animate-spin" : ""}
              />
              Atualizar
            </button>
          </div>
        </header>

        <nav
          className="flex gap-6 border-b border-[#D8DEE7] dark:border-[#252B36]"
          aria-label="Seções administrativas"
        >
          <Link
            href="/AdminPainel"
            className="border-b-2 border-transparent px-1 py-3 font-mono text-[10px] uppercase tracking-[0.16em] text-[#68778A] transition-colors hover:border-[#73839A] hover:text-[#182230] dark:text-[#8D99AA] dark:hover:border-[#8794A7] dark:hover:text-[#F4F6F8]"
          >
            Produtos
          </Link>
          <span
            className="border-b-2 border-[#182230] px-1 py-3 font-mono text-[10px] uppercase tracking-[0.16em] text-[#182230] dark:border-[#8DAEFF] dark:text-[#C7D6FF]"
            aria-current="page"
          >
            Auditoria
          </span>
        </nav>

        {modoPreview && (
          <p className="border-b border-[#E8D8AA] bg-[#FFF9E9] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#765B19] dark:border-[#57461D] dark:bg-[#211D12] dark:text-[#E8CE79]">
            Prévia local: registros ilustrativos, sem conexão com a API
          </p>
        )}

        <section
          className="grid grid-cols-1 border-b border-[#D8DEE7] bg-white sm:grid-cols-3 dark:border-[#252B36] dark:bg-[#11151D]"
          aria-label="Resumo da auditoria"
        >
          <div className="border-b border-[#D8DEE7] px-4 py-5 sm:border-r sm:border-b-0 sm:pr-6 dark:border-[#252B36]">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#68778A] dark:text-[#8D99AA]">
              Eventos registrados
            </p>
            <p className="mt-2 font-inter text-3xl font-semibold tabular-nums text-[#182230] dark:text-[#F4F6F8]">
              {carregando ? "—" : registros.length}
            </p>
          </div>
          <div className="border-b border-[#D8DEE7] px-4 py-5 sm:border-r sm:border-b-0 sm:px-6 dark:border-[#252B36]">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#68778A] dark:text-[#8D99AA]">
              Produtos criados
            </p>
            <p className="mt-2 font-inter text-3xl font-semibold tabular-nums text-[#18794E] dark:text-[#64D59B]">
              {carregando ? "—" : criacoes}
            </p>
          </div>
          <div className="px-4 py-5 sm:pl-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#68778A] dark:text-[#8D99AA]">
              Produtos excluídos
            </p>
            <p className="mt-2 font-inter text-3xl font-semibold tabular-nums text-[#B54745] dark:text-[#FF8D87]">
              {carregando ? "—" : exclusoes}
            </p>
          </div>
        </section>

        <section className="pt-7">
          <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <h2 className="font-inter text-base font-bold text-[#182230] dark:text-[#EFF2F6]">
              Atividade recente
            </h2>
            <div className="flex flex-col gap-2 sm:flex-row">
              <label className="relative block">
                <Search
                  size={16}
                  className="absolute top-1/2 left-3 -translate-y-1/2 text-[#8993A3] dark:text-[#8D99AA]"
                />
                <input
                  type="search"
                  value={busca}
                  onChange={(event) => setBusca(event.target.value)}
                  placeholder="Buscar produto, usuário ou ID"
                  aria-label="Buscar registros de auditoria"
                  className="h-10 w-full border border-[#CDD5DF] bg-white pl-9 pr-3 font-inter text-sm text-[#252B3A] outline-none placeholder:text-[#8993A3] focus:border-[#53627A] sm:w-72 dark:border-[#343D4B] dark:bg-[#151922] dark:text-[#E2E7EE] dark:placeholder:text-[#788598] dark:focus:border-[#7183A0]"
                />
              </label>
              <select
                value={acao}
                onChange={(event) =>
                  setAcao(event.target.value as "TODAS" | AuditAction)
                }
                aria-label="Filtrar por ação"
                className="h-10 border border-[#CDD5DF] bg-white px-3 font-inter text-sm text-[#252B3A] outline-none focus:border-[#53627A] dark:border-[#343D4B] dark:bg-[#151922] dark:text-[#E2E7EE] dark:focus:border-[#7183A0]"
              >
                <option value="TODAS">Todas as ações</option>
                <option value="CREATION">Criação</option>
                <option value="UPDATE">Atualização</option>
                <option value="DELETE">Exclusão</option>
              </select>
            </div>
          </div>

          {erro ? (
            <div
              className="flex items-start gap-3 border border-[#F0C7C5] bg-[#FFF7F6] p-4 text-[#8F302C] dark:border-[#633431] dark:bg-[#211615] dark:text-[#FFAAA4]"
              role="alert"
            >
              <CircleAlert size={18} className="mt-0.5 shrink-0" />
              <div>
                <p className="font-inter text-sm font-semibold">
                  Não foi possível carregar os registros
                </p>
                <p className="mt-1 font-inter text-sm">{erro}</p>
              </div>
            </div>
          ) : carregando ? (
            <div className="border-y border-[#D8DEE7] py-12 text-center font-inter text-sm text-[#68778A] dark:border-[#252B36] dark:text-[#A0AAB8]">
              Carregando registros...
            </div>
          ) : registrosFiltrados.length === 0 ? (
            <div className="border-y border-[#D8DEE7] py-14 text-center dark:border-[#252B36]">
              <Activity
                size={22}
                className="mx-auto text-[#8993A3] dark:text-[#8D99AA]"
              />
              <p className="mt-3 font-inter text-sm font-semibold text-[#252B3A] dark:text-[#E2E7EE]">
                {registros.length === 0
                  ? "Ainda não há eventos registrados."
                  : "Nenhum registro corresponde à busca."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto border-y border-[#D8DEE7] dark:border-[#252B36]">
              <table className="w-full min-w-195 border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#D8DEE7] bg-[#EDF0F4] dark:border-[#252B36] dark:bg-[#191E28]">
                    <th className="px-4 py-3 font-mono text-[10px] uppercase tracking-[0.12em] text-[#68778A] dark:text-[#9AA6B8]">
                      Evento
                    </th>
                    <th className="px-4 py-3 font-mono text-[10px] uppercase tracking-[0.12em] text-[#68778A] dark:text-[#9AA6B8]">
                      Produto
                    </th>
                    <th className="px-4 py-3 font-mono text-[10px] uppercase tracking-[0.12em] text-[#68778A] dark:text-[#9AA6B8]">
                      Responsável
                    </th>
                    <th className="px-4 py-3 font-mono text-[10px] uppercase tracking-[0.12em] text-[#68778A] dark:text-[#9AA6B8]">
                      Motivo
                    </th>
                    <th className="px-4 py-3 font-mono text-[10px] uppercase tracking-[0.12em] text-[#68778A] dark:text-[#9AA6B8]">
                      Data
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {registrosFiltrados.map((registro) => (
                    <tr
                      key={registro.id}
                      className="border-b border-[#E1E6EC] bg-white last:border-0 hover:bg-[#F7F9FB] dark:border-[#222A35] dark:bg-[#11151D] dark:hover:bg-[#181E28]"
                    >
                      <td className="whitespace-nowrap px-4 py-4">
                        <span
                          className={`inline-flex items-center gap-2 font-inter text-sm font-semibold ${registro.action === "DELETE" ? "text-[#B54745] dark:text-[#FF8D87]" : registro.action === "CREATION" ? "text-[#18794E] dark:text-[#64D59B]" : "text-[#475467] dark:text-[#C1CAD6]"}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${registro.action === "DELETE" ? "bg-[#D65B56] dark:bg-[#FF8D87]" : registro.action === "CREATION" ? "bg-[#2E9B68] dark:bg-[#64D59B]" : "bg-[#73839A] dark:bg-[#9AA6B8]"}`}
                          />
                          {actionLabels[registro.action] ?? registro.action}
                        </span>
                        <span className="mt-1 block font-mono text-[10px] text-[#8993A3] dark:text-[#8290A3]">
                          #{registro.id}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-inter text-sm font-semibold text-[#252B3A] dark:text-[#E2E7EE]">
                          {registro.productName || "Produto sem nome"}
                        </p>
                        <p className="mt-1 font-mono text-[10px] text-[#8993A3] dark:text-[#8290A3]">
                          ID {registro.auditId}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-inter text-sm text-[#252B3A] dark:text-[#D8DEE7]">
                          {registro.performedBy?.userName ||
                            "Usuário desconhecido"}
                        </p>
                        <p className="mt-1 font-inter text-xs text-[#8993A3] dark:text-[#8290A3]">
                          {registro.performedBy?.email || ""}
                        </p>
                      </td>
                      <td className="max-w-65 px-4 py-4 font-inter text-sm text-[#667085] dark:text-[#A0AAB8]">
                        <span className="line-clamp-2">
                          {registro.reason || "Sem motivo informado"}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 font-inter text-xs text-[#667085] dark:text-[#A0AAB8]">
                        {formatarData(registro.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!carregando && !erro && registrosFiltrados.length > 0 && (
            <p className="mt-3 text-right font-mono text-[10px] uppercase tracking-[0.12em] text-[#8993A3] dark:text-[#8290A3]">
              Exibindo {registrosFiltrados.length} de {registros.length}{" "}
              registros
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
