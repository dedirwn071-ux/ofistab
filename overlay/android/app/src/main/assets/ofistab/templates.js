/*
 * OfisTab official letter templates.
 *
 * A template turns form values into a list of blocks. The same blocks are drawn
 * as the live preview (HTML) and written as a Word file (.docx / .dotx).
 */
'use strict';

(function (root) {
	const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli',
		'Agustus', 'September', 'Oktober', 'November', 'Desember'];

	/** Width, height in twips (1/1440 inch). */
	const PAPER = {
		A4: { width: 11906, height: 16838, label: 'A4 (210 × 297 mm)' },
		F4: { width: 12189, height: 18709, label: 'F4 (215 × 330 mm)' },
	};
	const MARGIN = { top: 1134, right: 1134, bottom: 1417, left: 1701 };

	/** "2026-12-13" -> "13 Desember 2026". */
	function longDate(iso) {
		const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
		return m ? Number(m[3]) + ' ' + MONTHS[Number(m[2]) - 1] + ' ' + m[1] : '';
	}

	/* ---- form fields -------------------------------------------------- */

	function field(id, label, placeholder, type) {
		return { id: id, label: label, placeholder: placeholder, type: type || 'text' };
	}

	const HEAD = [
		field('institution', 'Institution', '[NAMA INSTANSI]'),
		field('unit', 'Work unit', '[UNIT KERJA]'),
		field('address', 'Address', '[Alamat lengkap, telepon, laman]'),
	];
	const NUMBER = field('number', 'Number', '[Nomor]');
	const SUBJECT = field('subject', 'Subject (Hal)', '[Hal]');
	const PLACE_DATE = [
		field('place', 'Place', '[Kota]'),
		field('date', 'Date', '[Tanggal]', 'date'),
	];
	const SIGNER = [
		field('position', 'Signer position', '[Jabatan]'),
		field('signer', 'Signer name', '[Nama penandatangan]'),
		field('nip', 'Signer NIP', '[NIP]'),
	];
	const CC = field('cc', 'CC (Tembusan), one per line', '', 'lines');

	function body(placeholder, label, id) {
		return field(id || 'body', label || 'Body, one paragraph per line', placeholder, 'lines');
	}

	/* ---- block helpers ------------------------------------------------ */

	function p(text, opts) {
		return Object.assign({ type: 'p', text: text }, opts);
	}

	function lines(text, opts) {
		return String(text).split('\n').filter((l) => l.trim() !== '').map((l) => p(l.trim(), opts));
	}

	/** Label : value rows without borders. */
	function pairs(rows, indent) {
		return { type: 'pairs', rows: rows, indent: indent || 0 };
	}

	function letterhead(v) {
		return [
			p(v.institution, { align: 'center', bold: true, size: 14, after: 0 }),
			p(v.unit, { align: 'center', bold: true, size: 13, after: 0 }),
			p(v.address, { align: 'center', size: 9, after: 240, rule: true }),
		];
	}

	function title(name, number) {
		return [
			p(name, { align: 'center', bold: true, after: 0 }),
			p('Nomor: ' + number, { align: 'center', after: 240 }),
		];
	}

	function signBlock(heading, position, name, nip) {
		const out = [p(position + ',', { after: 0 })];
		if (heading)
			out.unshift(p(heading, { after: 0 }));
		out.push(p('', { after: 0 }), p('', { after: 0 }), p('', { after: 0 }));
		out.push(p(name, { after: 0 }));
		if (nip)
			out.push(p('NIP ' + nip, { after: 0 }));
		return out;
	}

	/** One signature on the right, or two side by side. */
	function signatures(left, right) {
		return { type: 'sign', left: left, right: right };
	}

	function signed(v, withPlaceDate) {
		const heading = withPlaceDate ? v.place + ', ' + v.date : '';
		return signatures([], signBlock(heading, v.position, v.signer, v.nip));
	}

	function carbonCopies(v) {
		const list = lines(v.cc, { after: 0 });
		if (!list.length)
			return [];
		if (list.length > 1)
			list.forEach((item, i) => (item.text = i + 1 + '. ' + item.text));
		return [p('Tembusan:', { before: 240, after: 0 })].concat(list);
	}

	const CLOSING = 'Atas perhatian Saudara, kami ucapkan terima kasih.';

	/* ---- templates ---------------------------------------------------- */

	function outgoing(extraFields, middle) {
		return {
			fields: HEAD.concat([
				NUMBER,
				field('nature', 'Nature (Sifat)', 'Biasa'),
				field('attachment', 'Attachment (Lampiran)', '-'),
				SUBJECT,
			], PLACE_DATE, [
				field('to', 'To (Yth.)', '[Penerima]'),
				field('toPlace', 'Recipient place', '[Tempat]'),
				body('[Isi surat]'),
			], extraFields, SIGNER, [CC]),
			build: (v) => [].concat(
				letterhead(v),
				[
					p(v.place + ', ' + v.date, { align: 'right' }),
					pairs([['Nomor', v.number], ['Sifat', v.nature], ['Lampiran', v.attachment], ['Hal', v.subject]]),
					p('Yth. ' + v.to, { before: 240, after: 0 }),
					p('di ' + v.toPlace, { after: 240 }),
				],
				lines(v.body, { align: 'both', firstLine: 720 }),
				middle ? middle(v) : [],
				[p(CLOSING, { align: 'both', firstLine: 720, after: 360 }), signed(v, false)],
				carbonCopies(v),
			),
		};
	}

	function internal(name) {
		return {
			fields: HEAD.concat([
				NUMBER,
				field('to', 'To (Yth.)', '[Penerima]'),
				field('from', 'From (Dari)', '[Pengirim]'),
				SUBJECT,
				PLACE_DATE[1],
				body('[Isi]'),
			], SIGNER, [CC]),
			build: (v) => [].concat(
				letterhead(v),
				title(name, v.number),
				[
					pairs([['Yth.', v.to], ['Dari', v.from], ['Hal', v.subject], ['Tanggal', v.date]]),
					p('', { after: 240, rule: true }),
				],
				lines(v.body, { align: 'both', firstLine: 720 }),
				[p('', {}), signed(v, false)],
				carbonCopies(v),
			),
		};
	}

	const TEMPLATES = [
		Object.assign({ id: 'surat-dinas', name: 'Official Letter (Surat Dinas)' }, outgoing([])),
		Object.assign({ id: 'nota-dinas', name: 'Service Note (Nota Dinas)' }, internal('NOTA DINAS')),
		Object.assign({ id: 'undangan', name: 'Invitation (Surat Undangan)' }, outgoing(
			[
				field('eventDay', 'Event day and date', '[Hari, tanggal]'),
				field('eventTime', 'Time', '[Pukul] WIB'),
				field('eventPlace', 'Venue', '[Tempat acara]'),
				field('agenda', 'Agenda', '[Acara]'),
			],
			(v) => [
				pairs([['Hari, tanggal', v.eventDay], ['Waktu', v.eventTime], ['Tempat', v.eventPlace], ['Acara', v.agenda]], 720),
				p('', {}),
			],
		)),
		{
			id: 'surat-tugas',
			name: 'Assignment (Surat Tugas)',
			fields: HEAD.concat([
				NUMBER,
				body('[Pertimbangan penugasan]', 'Considering (Menimbang)', 'considering'),
				body('[Dasar penugasan]', 'Legal basis (Dasar)', 'basis'),
				field('assignee', 'Assignee name', '[Nama]'),
				field('assigneeNip', 'Assignee NIP', '[NIP]'),
				field('assigneePosition', 'Assignee position', '[Jabatan]'),
				body('[Uraian tugas, waktu, dan tempat]', 'Task (Untuk)', 'task'),
			], PLACE_DATE, SIGNER, [CC]),
			build: (v) => [].concat(
				letterhead(v),
				title('SURAT TUGAS', v.number),
				[pairs([['Menimbang', v.considering], ['Dasar', v.basis]])],
				[p('Memberi Tugas', { align: 'center', bold: true, before: 240, after: 240 })],
				[pairs([
					['Kepada', v.assignee],
					['NIP', v.assigneeNip],
					['Jabatan', v.assigneePosition],
					['Untuk', v.task],
				])],
				[p('', {}), signed(v, true)],
				carbonCopies(v),
			),
		},
		{
			id: 'surat-keterangan',
			name: 'Statement (Surat Keterangan)',
			fields: HEAD.concat([
				NUMBER,
				field('subjectName', 'Person described: name', '[Nama]'),
				field('subjectNip', 'Person described: NIP', '[NIP]'),
				field('subjectPosition', 'Person described: position', '[Jabatan]'),
				body('[Isi keterangan]'),
			], PLACE_DATE, SIGNER),
			build: (v) => [].concat(
				letterhead(v),
				title('SURAT KETERANGAN', v.number),
				[
					p('Yang bertanda tangan di bawah ini:', {}),
					pairs([['Nama', v.signer], ['NIP', v.nip], ['Jabatan', v.position]], 720),
					p('menerangkan bahwa:', { before: 240 }),
					pairs([['Nama', v.subjectName], ['NIP', v.subjectNip], ['Jabatan', v.subjectPosition]], 720),
					p('', {}),
				],
				lines(v.body, { align: 'both', firstLine: 720 }),
				[
					p('Demikian surat keterangan ini dibuat untuk dipergunakan sebagaimana mestinya.',
						{ align: 'both', firstLine: 720, after: 360 }),
					signed(v, true),
				],
			),
		},
		Object.assign({ id: 'memorandum', name: 'Memorandum' }, internal('MEMORANDUM')),
		{
			id: 'berita-acara',
			name: 'Official Record (Berita Acara)',
			fields: HEAD.concat([
				NUMBER,
				SUBJECT,
				field('eventDay', 'Day and date', '[Hari, tanggal]'),
				field('eventPlace', 'Venue', '[Tempat]'),
				field('first', 'First party name', '[Nama Pihak Pertama]'),
				field('firstPosition', 'First party position', '[Jabatan Pihak Pertama]'),
				field('second', 'Second party name', '[Nama Pihak Kedua]'),
				field('secondPosition', 'Second party position', '[Jabatan Pihak Kedua]'),
				body('[Uraian kegiatan]'),
			]),
			build: (v) => [].concat(
				letterhead(v),
				[p('BERITA ACARA', { align: 'center', bold: true, after: 0 }),
					p(v.subject, { align: 'center', bold: true, after: 0 }),
					p('Nomor: ' + v.number, { align: 'center', after: 240 })],
				[p('Pada hari ini, ' + v.eventDay + ', bertempat di ' + v.eventPlace + ', kami yang bertanda tangan di bawah ini:',
					{ align: 'both' })],
				[pairs([['Nama', v.first], ['Jabatan', v.firstPosition]], 720),
					p('selanjutnya disebut Pihak Pertama,', { before: 120 }),
					pairs([['Nama', v.second], ['Jabatan', v.secondPosition]], 720),
					p('selanjutnya disebut Pihak Kedua.', { before: 120 })],
				lines(v.body, { align: 'both', firstLine: 720 }),
				[p('Demikian berita acara ini dibuat dengan sebenarnya untuk dipergunakan sebagaimana mestinya.',
					{ align: 'both', firstLine: 720, after: 360 }),
				signatures(
					signBlock('Pihak Kedua', v.secondPosition, v.second, ''),
					signBlock('Pihak Pertama', v.firstPosition, v.first, ''),
				)],
			),
		},
		{
			id: 'notulen',
			name: 'Meeting Minutes (Notulen)',
			fields: HEAD.concat([
				field('eventDay', 'Day and date', '[Hari, tanggal]'),
				field('eventTime', 'Time', '[Pukul] WIB'),
				field('eventPlace', 'Venue', '[Tempat]'),
				field('chair', 'Chair', '[Pimpinan rapat]'),
				field('participants', 'Participants', '[Peserta]'),
				field('agenda', 'Agenda', '[Agenda]'),
				body('[Pembahasan]', 'Discussion', 'body'),
				body('[Kesimpulan dan tindak lanjut]', 'Conclusions', 'conclusion'),
				field('minuteTaker', 'Minute taker', '[Notulis]'),
			]),
			build: (v) => [].concat(
				letterhead(v),
				[p('NOTULA RAPAT', { align: 'center', bold: true, after: 240 })],
				[pairs([
					['Hari, tanggal', v.eventDay], ['Waktu', v.eventTime], ['Tempat', v.eventPlace],
					['Pimpinan', v.chair], ['Peserta', v.participants], ['Agenda', v.agenda],
				]), p('', { after: 240, rule: true })],
				[p('Pembahasan', { bold: true })],
				lines(v.body, { align: 'both' }),
				[p('Kesimpulan', { bold: true, before: 120 })],
				lines(v.conclusion, { align: 'both' }),
				[p('', {}), signatures(
					signBlock('', 'Pimpinan Rapat', v.chair, ''),
					signBlock('', 'Notulis', v.minuteTaker, ''),
				)],
			),
		},
		{
			id: 'laporan',
			name: 'Activity Report (Laporan)',
			fields: HEAD.concat([
				field('subject', 'Activity', '[Nama kegiatan]'),
				body('[Latar belakang, maksud, dan tujuan]', 'Introduction', 'intro'),
				body('[Waktu, tempat, peserta, dan jalannya kegiatan]', 'Implementation', 'activity'),
				body('[Hasil yang dicapai]', 'Results', 'result'),
				body('[Simpulan dan saran]', 'Closing', 'closing'),
			], PLACE_DATE, SIGNER),
			build: (v) => [].concat(
				letterhead(v),
				[p('LAPORAN', { align: 'center', bold: true, after: 0 }),
					p(v.subject, { align: 'center', bold: true, after: 240 })],
				[p('A. Pendahuluan', { bold: true })], lines(v.intro, { align: 'both', firstLine: 720 }),
				[p('B. Pelaksanaan', { bold: true, before: 120 })], lines(v.activity, { align: 'both', firstLine: 720 }),
				[p('C. Hasil', { bold: true, before: 120 })], lines(v.result, { align: 'both', firstLine: 720 }),
				[p('D. Penutup', { bold: true, before: 120 })], lines(v.closing, { align: 'both', firstLine: 720 }),
				[p('', {}), signed(v, true)],
			),
		},
	];

	// Private-use characters around values the user typed, for the preview.
	const MARK_START = '';
	const MARK_END = '';

	/** Form values with placeholders filled in for everything left empty. */
	function resolve(template, input, mark) {
		const out = {};
		for (const f of template.fields) {
			let value = String((input && input[f.id]) || '').replace(/[]/g, '').trim();
			if (f.type === 'date')
				value = longDate(value);
			if (value && mark)
				value = value.split('\n').map((l) => (l.trim() ? MARK_START + l.trim() + MARK_END : '')).join('\n');
			out[f.id] = value || f.placeholder;
		}
		return out;
	}

	function blocks(template, input, mark) {
		return template.build(resolve(template, input, mark));
	}

	/* ---- HTML preview ------------------------------------------------- */

	function escapeXml(text) {
		return String(text)
			// eslint-disable-next-line no-control-regex
			.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f￾￿]/g, '')
			.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
	}

	const pt = (twips) => twips / 20 + 'pt';

	function toHtml(list) {
		return list.map((b) => {
			if (b.type === 'pairs') {
				const rows = b.rows.map((r) => '<tr><td class="k">' + escapeXml(r[0]) + '</td><td class="c">:</td><td>'
					+ escapeXml(r[1]).replace(/\n/g, '<br>') + '</td></tr>').join('');
				return '<table class="pairs" style="margin-left:' + pt(b.indent) + '">' + rows + '</table>';
			}
			if (b.type === 'sign') {
				return '<div class="sign"><div>' + toHtml(b.left) + '</div><div>' + toHtml(b.right) + '</div></div>';
			}
			const style = [
				'text-align:' + (b.align === 'both' ? 'justify' : b.align || 'left'),
				'margin:' + pt(b.before || 0) + ' 0 ' + pt(b.after === undefined ? 120 : b.after),
				b.bold ? 'font-weight:bold' : '',
				b.size ? 'font-size:' + b.size + 'pt' : '',
				b.firstLine ? 'text-indent:' + pt(b.firstLine) : '',
				b.rule ? 'border-bottom:1.5pt solid #000' : '',
			].filter(Boolean).join(';');
			return '<p style="' + style + '">' + (escapeXml(b.text) || '&nbsp;') + '</p>';
		}).join('');
	}

	/* ---- WordprocessingML --------------------------------------------- */

	function run(text, b) {
		const props = (b.bold ? '<w:b/>' : '')
			+ (b.size ? '<w:sz w:val="' + b.size * 2 + '"/><w:szCs w:val="' + b.size * 2 + '"/>' : '');
		const parts = escapeXml(text).split('\n').map((t) => '<w:t xml:space="preserve">' + t + '</w:t>');
		return '<w:r>' + (props ? '<w:rPr>' + props + '</w:rPr>' : '') + parts.join('<w:br/>') + '</w:r>';
	}

	function paragraph(b) {
		let props = '';
		if (b.rule)
			props += '<w:pBdr><w:bottom w:val="single" w:sz="12" w:space="4" w:color="000000"/></w:pBdr>';
		props += '<w:spacing w:before="' + (b.before || 0) + '" w:after="' + (b.after === undefined ? 120 : b.after) + '"/>';
		if (b.firstLine)
			props += '<w:ind w:firstLine="' + b.firstLine + '"/>';
		if (b.align)
			props += '<w:jc w:val="' + b.align + '"/>';
		return '<w:p><w:pPr>' + props + '</w:pPr>' + (b.text ? run(b.text, b) : '') + '</w:p>';
	}

	function table(widths, rows, indent) {
		const none = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV']
			.map((side) => '<w:' + side + ' w:val="nil"/>').join('');
		const grid = widths.map((w) => '<w:gridCol w:w="' + w + '"/>').join('');
		const body = rows.map((cells) => '<w:tr>' + cells.map((content, i) =>
			'<w:tc><w:tcPr><w:tcW w:w="' + widths[i] + '" w:type="dxa"/></w:tcPr>' + content + '</w:tc>').join('') + '</w:tr>');
		return '<w:tbl><w:tblPr><w:tblW w:w="' + widths.reduce((a, b) => a + b, 0) + '" w:type="dxa"/>'
			+ (indent ? '<w:tblInd w:w="' + indent + '" w:type="dxa"/>' : '')
			+ '<w:tblBorders>' + none + '</w:tblBorders><w:tblLayout w:type="fixed"/>'
			+ '<w:tblCellMar><w:left w:w="0" w:type="dxa"/><w:right w:w="60" w:type="dxa"/></w:tblCellMar></w:tblPr>'
			+ '<w:tblGrid>' + grid + '</w:tblGrid>' + body.join('') + '</w:tbl>';
	}

	function toWordml(list, textWidth) {
		return list.map((b) => {
			if (b.type === 'pairs') {
				const widths = [1900, 280, textWidth - 2180 - b.indent];
				const cell = (text) => paragraph({ text: text, after: 0 });
				return table(widths, b.rows.map((r) => [cell(r[0]), cell(':'), cell(r[1])]), b.indent);
			}
			if (b.type === 'sign') {
				const half = Math.floor(textWidth / 2);
				const cell = (items) => toWordml(items, half) || paragraph({ text: '', after: 0 });
				return table([half, textWidth - half], [[cell(b.left), cell(b.right)]], 0);
			}
			return paragraph(b);
		}).join('');
	}

	const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"'
		+ ' xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
	const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
	const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
	const CT = 'application/vnd.openxmlformats-officedocument.wordprocessingml.';

	/** Page number as "- 2 -", not shown on the first page. */
	const PAGE_HEADER = XML + '<w:hdr ' + NS + '><w:p><w:pPr><w:jc w:val="center"/></w:pPr>'
		+ '<w:r><w:t xml:space="preserve">- </w:t></w:r>'
		+ '<w:fldSimple w:instr=" PAGE "><w:r><w:t>2</w:t></w:r></w:fldSimple>'
		+ '<w:r><w:t xml:space="preserve"> -</w:t></w:r></w:p></w:hdr>';

	function parts(template, input, paperName, asTemplate) {
		const paper = PAPER[paperName] || PAPER.A4;
		const textWidth = paper.width - MARGIN.left - MARGIN.right;
		const document = XML + '<w:document ' + NS + '><w:body>'
			+ toWordml(blocks(template, input), textWidth)
			+ '<w:sectPr><w:headerReference w:type="default" r:id="rIdHeader"/>'
			+ '<w:pgSz w:w="' + paper.width + '" w:h="' + paper.height + '"/>'
			+ '<w:pgMar w:top="' + MARGIN.top + '" w:right="' + MARGIN.right + '" w:bottom="' + MARGIN.bottom
			+ '" w:left="' + MARGIN.left + '" w:header="567" w:footer="567" w:gutter="0"/>'
			+ '<w:titlePg/></w:sectPr></w:body></w:document>';

		return {
			'[Content_Types].xml': XML + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
				+ '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
				+ '<Default Extension="xml" ContentType="application/xml"/>'
				+ '<Override PartName="/word/document.xml" ContentType="' + CT
				+ (asTemplate ? 'template' : 'document') + '.main+xml"/>'
				+ '<Override PartName="/word/styles.xml" ContentType="' + CT + 'styles+xml"/>'
				+ '<Override PartName="/word/header1.xml" ContentType="' + CT + 'header+xml"/>'
				+ '</Types>',
			'_rels/.rels': XML + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
				+ '<Relationship Id="rId1" Type="' + REL + '/officeDocument" Target="word/document.xml"/></Relationships>',
			'word/_rels/document.xml.rels': XML
				+ '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
				+ '<Relationship Id="rIdStyles" Type="' + REL + '/styles" Target="styles.xml"/>'
				+ '<Relationship Id="rIdHeader" Type="' + REL + '/header" Target="header1.xml"/></Relationships>',
			'word/styles.xml': XML + '<w:styles ' + NS + '><w:docDefaults><w:rPrDefault><w:rPr>'
				+ '<w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial" w:eastAsia="Arial"/>'
				+ '<w:sz w:val="24"/><w:szCs w:val="24"/><w:lang w:val="id-ID"/></w:rPr></w:rPrDefault>'
				+ '<w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr></w:pPrDefault>'
				+ '</w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal">'
				+ '<w:name w:val="Normal"/><w:qFormat/></w:style></w:styles>',
			'word/header1.xml': PAGE_HEADER,
			'word/document.xml': document,
		};
	}

	/* ---- zip (stored, no compression) ---------------------------------- */

	const CRC_TABLE = (() => {
		const table = new Uint32Array(256);
		for (let n = 0; n < 256; n++) {
			let c = n;
			for (let k = 0; k < 8; k++)
				c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
			table[n] = c >>> 0;
		}
		return table;
	})();

	function crc32(bytes) {
		let c = 0xffffffff;
		for (let i = 0; i < bytes.length; i++)
			c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
		return (c ^ 0xffffffff) >>> 0;
	}

	/** [signature/value, size in bytes] pairs, little endian. */
	function record(fields) {
		const bytes = [];
		for (const [value, size] of fields)
			for (let i = 0; i < size; i++)
				bytes.push((value >>> (8 * i)) & 0xff);
		return Uint8Array.from(bytes);
	}

	function zip(files) {
		const encoder = new TextEncoder();
		const out = [];
		const directory = [];
		let offset = 0;
		const DATE = 0x21; // 1980-01-01, the zip epoch

		for (const name of Object.keys(files)) {
			const nameBytes = encoder.encode(name);
			const data = encoder.encode(files[name]);
			const crc = crc32(data);
			const common = [[20, 2], [0x0800, 2], [0, 2], [0, 2], [DATE, 2], [crc, 4],
				[data.length, 4], [data.length, 4], [nameBytes.length, 2], [0, 2]];
			const local = record([[0x04034b50, 4]].concat(common));
			out.push(local, nameBytes, data);
			directory.push(record([[0x02014b50, 4], [20, 2]].concat(common,
				[[0, 2], [0, 2], [0, 2], [0, 4], [offset, 4]])), nameBytes);
			offset += local.length + nameBytes.length + data.length;
		}

		const directorySize = directory.reduce((sum, part) => sum + part.length, 0);
		const count = Object.keys(files).length;
		const end = record([[0x06054b50, 4], [0, 2], [0, 2], [count, 2], [count, 2],
			[directorySize, 4], [offset, 4], [0, 2]]);

		const all = out.concat(directory, [end]);
		const result = new Uint8Array(all.reduce((sum, part) => sum + part.length, 0));
		let at = 0;
		for (const part of all) {
			result.set(part, at);
			at += part.length;
		}
		return result;
	}

	const api = {
		TEMPLATES: TEMPLATES,
		PAPER: PAPER,
		longDate: longDate,
		preview: (template, input) => toHtml(blocks(template, input, true))
			.replace(//g, '<mark>').replace(//g, '</mark>'),
		docx: (template, input, paperName, asTemplate) => zip(parts(template, input, paperName, asTemplate)),
	};

	if (typeof module === 'object' && module.exports)
		module.exports = api;
	else
		root.OfisTabTemplates = api;
})(this);
