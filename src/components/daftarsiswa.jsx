
import React, { useEffect, useState } from "react";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5001/api/siswa";

const formKosong = {
  kode_siswa: "",
  nama_siswa: "",
  alamat_siswa: "",
  tgl_siswa: "",
  jurusan_siswa: "",
};

export default function DaftarSiswa() {
  const [siswa, setSiswa] = useState([]);
  const [form, setForm] = useState(formKosong);
  const [editMode, setEditMode] = useState(false);
  const [kodeEdit, setKodeEdit] = useState("");
  const [cari, setCari] = useState("");
  const [loading, setLoading] = useState(false);
  const [menyimpan, setMenyimpan] = useState(false);
  const [pesan, setPesan] = useState("");
  const [error, setError] = useState("");

  // Membaca respons backend
  const bacaRespons = async (response) => {
    const teks = await response.text();

    let hasil = {};

    try {
      hasil = teks ? JSON.parse(teks) : {};
    } catch {
      hasil = { message: teks };
    }

    if (!response.ok) {
      throw new Error(
        hasil.message || hasil.error || "Permintaan gagal"
      );
    }

    return hasil;
  };

  // Mengambil data siswa
  const ambilDataSiswa = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(API_URL);
      const hasil = await bacaRespons(response);

      const daftar = Array.isArray(hasil)
        ? hasil
        : Array.isArray(hasil.data)
        ? hasil.data
        : Array.isArray(hasil.siswa)
        ? hasil.siswa
        : null;

      if (!daftar) {
        throw new Error("Format data dari server tidak valid");
      }

      setSiswa(daftar);
    } catch (err) {
      setError("Gagal mengambil data: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    ambilDataSiswa();
  }, []);

  // Mengubah isi formulir
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((sebelumnya) => ({
      ...sebelumnya,
      [name]: value,
    }));
  };

  // Tambah atau simpan perubahan siswa
  const handleSubmit = async (e) => {
    e.preventDefault();

    setPesan("");
    setError("");
    setMenyimpan(true);

    try {
      const url = editMode
        ? `${API_URL}/${encodeURIComponent(kodeEdit)}`
        : API_URL;

      const response = await fetch(url, {
        method: editMode ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      await bacaRespons(response);

      setPesan(
        editMode
          ? "Data siswa berhasil diperbarui!"
          : "Data siswa berhasil ditambahkan!"
      );

      setForm({ ...formKosong });
      setEditMode(false);
      setKodeEdit("");

      await ambilDataSiswa();
    } catch (err) {
      setError("Gagal menyimpan data: " + err.message);
    } finally {
      setMenyimpan(false);
    }
  };

  // Memilih data yang akan diedit
  const handleEdit = (item) => {
    setForm({
      kode_siswa: item.kode_siswa || "",
      nama_siswa: item.nama_siswa || "",
      alamat_siswa: item.alamat_siswa || "",
      tgl_siswa: item.tgl_siswa
        ? String(item.tgl_siswa).slice(0, 10)
        : "",
      jurusan_siswa: item.jurusan_siswa || "",
    });

    // Menyimpan kode lama untuk alamat PUT
    setKodeEdit(item.kode_siswa);

    setEditMode(true);
    setPesan("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Menghapus siswa
  const handleDelete = async (kode) => {
    const yakin = window.confirm(
      `Apakah kamu yakin ingin menghapus siswa ${kode}?`
    );

    if (!yakin) return;

    setError("");
    setPesan("");

    try {
      const response = await fetch(
        `${API_URL}/${encodeURIComponent(kode)}`,
        {
          method: "DELETE",
        }
      );

      await bacaRespons(response);

      setPesan("Data siswa berhasil dihapus!");

      if (editMode && kodeEdit === kode) {
        resetForm();
      }

      await ambilDataSiswa();
    } catch (err) {
      setError("Gagal menghapus data: " + err.message);
    }
  };

  // Reset atau batal edit
  const resetForm = () => {
    setForm({ ...formKosong });
    setEditMode(false);
    setKodeEdit("");
    setPesan("");
    setError("");
  };

  // Pencarian siswa
  const hasilPencarian = siswa.filter((item) => {
    const kata = cari.toLowerCase();

    return (
      String(item.kode_siswa || "").toLowerCase().includes(kata) ||
      String(item.nama_siswa || "").toLowerCase().includes(kata) ||
      String(item.jurusan_siswa || "").toLowerCase().includes(kata)
    );
  });

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-8">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}
        <div className="mb-8 rounded-2xl bg-blue-700 p-8 text-white shadow-lg">
          <p className="text-sm font-medium text-blue-200">
            SISTEM INFORMASI SEKOLAH
          </p>

          <h1 className="mt-2 text-3xl font-bold">
            Manajemen Data Siswa
          </h1>

          <p className="mt-2 text-blue-100">
            Kelola data siswa dengan mudah dan praktis.
          </p>
        </div>

        {/* PESAN */}
        {pesan && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-green-700">
            {pesan}
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {/* STATISTIK */}
        <div className="mb-8 grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">
              Total Seluruh Siswa
            </p>

            <h2 className="mt-2 text-3xl font-bold text-blue-600">
              {siswa.length}
            </h2>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">
              Hasil Pencarian
            </p>

            <h2 className="mt-2 text-3xl font-bold text-green-600">
              {hasilPencarian.length}
            </h2>
          </div>
        </div>

        {/* FORM TAMBAH DAN EDIT */}
        <div className="mb-8 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-1 text-xl font-bold text-slate-800">
            {editMode ? "Edit Data Siswa" : "Tambah Data Siswa"}
          </h2>

          <p className="mb-6 text-sm text-slate-500">
            {editMode
              ? "Ubah informasi siswa melalui formulir berikut."
              : "Isi informasi siswa pada formulir berikut."}
          </p>

          {editMode && (
            <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-800">
              Mode Edit: Kamu sedang mengubah data siswa.
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="grid gap-5 md:grid-cols-2">

              {/* KODE SISWA */}
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Kode Siswa
                </label>

                <input
                  type="text"
                  name="kode_siswa"
                  value={form.kode_siswa}
                  onChange={handleChange}
                  placeholder="Contoh: S001"
                  required
                  maxLength="20"
                  className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* NAMA SISWA */}
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Nama Siswa
                </label>

                <input
                  type="text"
                  name="nama_siswa"
                  value={form.nama_siswa}
                  onChange={handleChange}
                  placeholder="Masukkan nama siswa"
                  required
                  maxLength="100"
                  className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* ALAMAT */}
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Alamat Siswa
                </label>

                <textarea
                  name="alamat_siswa"
                  value={form.alamat_siswa}
                  onChange={handleChange}
                  placeholder="Masukkan alamat siswa"
                  rows="3"
                  className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* TANGGAL LAHIR */}
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Tanggal Lahir Siswa
                </label>

                <input
                  type="date"
                  name="tgl_siswa"
                  value={form.tgl_siswa}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* JURUSAN */}
              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold">
                  Jurusan Siswa
                </label>

                <input
                  type="text"
                  name="jurusan_siswa"
                  value={form.jurusan_siswa}
                  onChange={handleChange}
                  placeholder="Contoh: RPL, TKJ, AKL"
                  required
                  maxLength="100"
                  className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            {/* TOMBOL FORM */}
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={menyimpan}
                className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {menyimpan
                  ? "Menyimpan..."
                  : editMode
                  ? "Simpan Perubahan"
                  : "+ Tambah Siswa"}
              </button>

              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-slate-300 px-6 py-3 font-semibold text-slate-600 hover:bg-slate-100"
              >
                {editMode ? "Batal Edit" : "Reset Form"}
              </button>
            </div>
          </form>
        </div>

        {/* TABEL SISWA */}
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b p-6 md:flex-row md:items-center">
            <div>
              <h2 className="text-xl font-bold text-slate-800">
                Daftar Seluruh Siswa
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Data siswa dari database sekolah.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={cari}
                onChange={(e) => setCari(e.target.value)}
                placeholder="Cari nama atau kode..."
                className="rounded-lg border border-slate-300 px-4 py-2 outline-none focus:border-blue-500"
              />

              <button
                type="button"
                onClick={ambilDataSiswa}
                disabled={loading}
                className="rounded-lg bg-slate-800 px-4 py-2 font-semibold text-white hover:bg-slate-700"
              >
                {loading ? "Memuat..." : "Refresh"}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-4">No</th>
                  <th className="p-4">Kode Siswa</th>
                  <th className="p-4">Nama Siswa</th>
                  <th className="p-4">Alamat</th>
                  <th className="p-4">Tanggal Lahir</th>
                  <th className="p-4">Jurusan</th>
                  <th className="p-4 text-center">Aksi</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan="7" className="p-8 text-center">
                      Memuat data siswa...
                    </td>
                  </tr>
                ) : hasilPencarian.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="p-8 text-center text-slate-500">
                      Tidak ada data siswa ditemukan.
                    </td>
                  </tr>
                ) : (
                  hasilPencarian.map((item, index) => (
                    <tr
                      key={item.kode_siswa}
                      className="hover:bg-slate-50"
                    >
                      <td className="p-4">{index + 1}</td>

                      <td className="p-4 font-semibold text-blue-600">
                        {item.kode_siswa}
                      </td>

                      <td className="p-4 font-medium">
                        {item.nama_siswa}
                      </td>

                      <td className="p-4">
                        {item.alamat_siswa || "-"}
                      </td>

                      <td className="p-4">
                        {item.tgl_siswa
                          ? String(item.tgl_siswa).slice(0, 10)
                          : "-"}
                      </td>

                      <td className="p-4">
                        {item.jurusan_siswa || "-"}
                      </td>

                      <td className="p-4">
                        <div className="flex justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleEdit(item)}
                            className="rounded-lg bg-amber-100 px-3 py-2 font-semibold text-amber-700 hover:bg-amber-200"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(item.kode_siswa)}
                            className="rounded-lg bg-red-100 px-3 py-2 font-semibold text-red-700 hover:bg-red-200"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t p-4 text-sm text-slate-500">
            Menampilkan {hasilPencarian.length} dari {siswa.length} siswa.
          </div>
        </div>

        {/* FOOTER */}
        <p className="mt-8 text-center text-sm text-slate-400">
          Sistem Informasi Data Siswa © 2026
        </p>
      </div>
    </div>
  );
}
