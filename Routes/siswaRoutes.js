const express = require("express");

const router = express.Router();

const siswaController = require("../Controller/siswaController");

// CREATE
router.post("/", siswaController.createSiswa);

// READ - Semua siswa
router.get("/", siswaController.getAllSiswa);

// READ - Siswa berdasarkan kode
router.get("/:kode_siswa", siswaController.getSiswaById);

// UPDATE
router.put("/:kode_siswa", siswaController.updateSiswa);

// DELETE
router.delete("/:kode_siswa", siswaController.deleteSiswa);

module.exports = router;