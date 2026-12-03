/*
 * TablePager - pasang DataTables (pilihan 10/25/50/100 entri, info, pagination)
 * pada tabel yang isi <tbody>-nya dirender ulang lewat JavaScript.
 *
 * Pemakaian:
 *   TablePager.setRows(tableElement, htmlBaris, { searching: true });
 *   TablePager.resetPage(tableElement);   // opsional: paksa kembali ke halaman 1 pada render berikutnya
 *
 * - Halaman aktif, jumlah entri per halaman, dan kata pencarian dipertahankan
 *   saat tabel dirender ulang (mis. auto-refresh), selama jumlah baris tidak berubah.
 * - Baris pesan kosong/loading (<td colspan>) tidak diinisialisasi sebagai DataTable.
 * - Urutan baris mengikuti urutan dari JavaScript (ordering dimatikan).
 */
(function (global) {
  "use strict";

  const state = new WeakMap();

  const LANGUAGE = {
    search: "Cari:",
    lengthMenu: "Tampilkan _MENU_ entri",
    info: "Menampilkan _START_ sampai _END_ dari _TOTAL_ entri",
    infoEmpty: "Tidak ada data untuk ditampilkan",
    infoFiltered: "(disaring dari _MAX_ total entri)",
    zeroRecords: "Data tidak ditemukan",
    emptyTable: "Tidak ada data",
    paginate: { first: "Awal", last: "Akhir", next: "Berikutnya", previous: "Sebelumnya" },
  };

  function hasDataTables() {
    return !!(global.jQuery && global.jQuery.fn && global.jQuery.fn.DataTable);
  }

  function isActive(table) {
    return hasDataTables() && global.jQuery.fn.DataTable.isDataTable(table);
  }

  function begin(table) {
    const st = state.get(table) || {};
    if (isActive(table)) {
      const dt = global.jQuery(table).DataTable();
      st.page = st.reset ? 0 : dt.page();
      st.reset = false;
      st.len = dt.page.len();
      st.search = dt.search();
      st.rows = dt.page.info().recordsTotal;
      dt.destroy();
    }
    state.set(table, st);
  }

  function end(table, options) {
    if (!hasDataTables() || !table.tBodies[0]) return;
    const tbody = table.tBodies[0];
    // Pesan kosong / loading / error memakai colspan -> jangan jadikan DataTable
    if (!tbody.rows.length || tbody.querySelector("td[colspan]")) return;

    const st = state.get(table) || {};
    const opts = Object.assign({
      pageLength: st.len || 10,
      lengthMenu: [[10, 25, 50, 100, -1], [10, 25, 50, 100, "Semua"]],
      language: LANGUAGE,
      ordering: false,
      searching: false,
      autoWidth: false,
      deferRender: true,
      stateSave: false,
      initComplete: function () {
        const wrapper = global.jQuery(table).closest(".dataTables_wrapper");
        wrapper.addClass("table-pager");
        if (options && options.flush) wrapper.addClass("table-pager-flush");
      },
    }, options || {});
    delete opts.flush;

    const dt = global.jQuery(table).DataTable(opts);

    if (opts.searching && st.search) dt.search(st.search).draw();

    const sameSize = st.rows === dt.page.info().recordsTotal;
    if (st.page && sameSize) {
      const lastPage = Math.max(0, dt.page.info().pages - 1);
      dt.page(Math.min(st.page, lastPage)).draw("page");
    }
  }

  const TablePager = {
    setRows(table, html, options) {
      if (!table || !table.tBodies[0]) return;
      begin(table);
      table.tBodies[0].innerHTML = html;
      end(table, options);
    },
    resetPage(table) {
      const st = state.get(table) || {};
      st.reset = true;
      state.set(table, st);
    },
  };

  global.TablePager = TablePager;
})(window);
