const db = require("../db");

// CREATE - Tambah siswa
exports.createSiswa = (req, res) => {
    const {
        kode_siswa,
        nama_siswa,
        alamat_siswa,
        tgl_siswa,
        jurusan_siswa
    } = req.body;

    db.query(
        "INSERT INTO siswa (kode_siswa, nama_siswa, alamat_siswa, tgl_siswa, jurusan_siswa) VALUES (?, ?, ?, ?, ?)",
        [kode_siswa, nama_siswa, alamat_siswa, tgl_siswa, jurusan_siswa],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.status(201).json({
                message: "Data siswa berhasil ditambahkan",
                kode_siswa: kode_siswa
            });
        }
    );
};


// READ - Menampilkan semua siswa
exports.getAllSiswa = (req, res) => {
    db.query("SELECT * FROM siswa", (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        res.json(results);
    });
};


// READ - Menampilkan siswa berdasarkan kode
exports.getSiswaById = (req, res) => {
    const { kode_siswa } = req.params;

    db.query(
        "SELECT * FROM siswa WHERE kode_siswa = ?",
        [kode_siswa],
        (err, results) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            if (results.length === 0) {
                return res.status(404).json({
                    message: "Data siswa tidak ditemukan"
                });
            }

            res.json(results[0]);
        }
    );
};


// UPDATE - Mengubah data siswa
exports.updateSiswa = (req, res) => {
    const { kode_siswa } = req.params;

    const {
        nama_siswa,
        alamat_siswa,
        tgl_siswa,
        jurusan_siswa
    } = req.body;

    db.query(
        "UPDATE siswa SET nama_siswa = ?, alamat_siswa = ?, tgl_siswa = ?, jurusan_siswa = ? WHERE kode_siswa = ?",
        [
            nama_siswa,
            alamat_siswa,
            tgl_siswa,
            jurusan_siswa,
            kode_siswa
        ],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Data siswa tidak ditemukan"
                });
            }

            res.json({
                message: "Data siswa berhasil diupdate"
            });
        }
    );
};


// DELETE - Menghapus data siswa
exports.deleteSiswa = (req, res) => {
    const { kode_siswa } = req.params;

    db.query(
        "DELETE FROM siswa WHERE kode_siswa = ?",
        [kode_siswa],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Data siswa tidak ditemukan"
                });
            }

            res.json({
                message: "Data siswa berhasil dihapus"
            });
        }
    );
};