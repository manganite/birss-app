# Birss vs International Tables: Comparison of Point Group Conventions

Comparison of point group names, axis conventions, and magnetic group symbols
between R. R. Birss, *Symmetry and Magnetism* (1966) — as transcribed in this
repository — and the *International Tables for Crystallography* (ITC):
- ITC Vol. A, Chapter 3.2 (ch3o2.pdf): the 32 crystallographic point groups
- ITC Vol. D, Section 1.5 (ch1o5.pdf): the 122 magnetic point groups

---

## 1. The 32 Classical Point Groups

### 1.1 Hermann–Mauguin symbols

All 32 short HM symbols match between Birss Table 3 and ITC, with one setting
choice for D<sub>3h</sub>:

| System | Groups |
|---|---|
| Triclinic | 1, -1 |
| Monoclinic | 2, m, 2/m |
| Orthorhombic | 222, mm2, mmm |
| Tetragonal | 4, -4, 4/m, 422, 4mm, -42m, 4/mmm |
| Trigonal | 3, -3, 32, 3m, -3m |
| Hexagonal | 6, -6, 6/m, 622, 6mm, **-6m2**, 6/mmm |
| Cubic | 23, m3, 432, -43m, m3m |

**Cubic bar notation**: Birss abbreviates the bar on the 3-fold roto-inversion in
cubic groups, writing **m3** where ITC writes **m-3** (= m3̄). This affects 6 of
the 11 cubic symbols: m3/m-3, m3m/m-3m, and their 4 magnetic derivatives
(m'3/m'-3', m3m'/m-3m', m'3m'/m'-3'm', m'3m/m'-3'm). Both notations refer to
the same groups — Birss's convention is more compact; ITC's is more explicit.

**D<sub>3h</sub> setting**: ITC Vol. A Table 3.2.1.4 uses **-62m** as its primary
listing for D<sub>3h</sub>, with -6m2 described as an alternate setting. ITC
Vol. D Table 1.5.2.3 (magnetic groups) uses **-6m2**. Birss uses **-6m2**
throughout (Tables 3, 6, 7), agreeing with Vol. D. Both -6m2 and -62m describe
the same abstract group (see §3.2 for the geometric meaning of the two settings).

The trigonal and hexagonal symbols also carry a **different physical meaning** in
Birss vs. ITC — see §3 for the full explanation.

### 1.2 Monoclinic setting

Birss uses a **z-unique** monoclinic setting: the 2-fold axis (or mirror normal)
is along z, with generating matrix σ(3) = [2_z] for class 2. The ITC standard
is **b-unique** (2-fold along b = y). When comparing monoclinic tensor forms,
Birss's z plays the role of ITC's b.

---

## 2. The 90 Magnetic Point Groups (Types I and III)

### 2.1 Hermann–Mauguin symbols

Apart from the bar of the cubic symbols (§1.1), all short HM symbols match between Birss Table 6 and
ITC Table 1.5.2.3 **except two**:

| Magnetic group | ITC (Table 1.5.2.3) | Birss (Table 6) | Reason |
|---|---|---|---|
| D<sub>2h</sub>(C<sub>2h</sub>) | mm'm' | m'm'm | different axes: the unprimed 2-fold axis is x in ITC, z in Birss |
| D<sub>6h</sub>(D<sub>3h</sub>) | 6'/mmm' | 6'/mm'm | same axes, different reading of the symbol (§3.3) |

### 2.2 The 6/mmm family in detail

The 6/mmm family has 5 BW (type III) members. Four match; the fifth differs:

| Schoenflies P(H) | ITC short | Birss short | Subgroup H | Match? |
|---|---|---|---|---|
| D<sub>6h</sub>(D<sub>3d</sub>) | 6'/m'mm' | 6'/m'mm' | -3m | ✓ |
| D<sub>6h</sub>(C<sub>6h</sub>) | 6/mm'm' | 6/mm'm' | 6/m | ✓ |
| D<sub>6h</sub>(D<sub>6</sub>) | 6/m'm'm' | 6/m'm'm' | 622 | ✓ |
| D<sub>6h</sub>(C<sub>6v</sub>) | 6/m'mm | 6/m'mm | 6mm | ✓ |
| D<sub>6h</sub>(D<sub>3h</sub>) | **6'/mmm'** | **6'/mm'm** | -6m2 | ✗ |

A match of the symbol does not mean the same orientation: 6'/m'mm' stands for two orientations 30°
apart, and the one group whose symbols differ has the same orientation in both sources (§3.3).

### 2.3 Parenthesized entries in Birss Table 7

Birss uses parentheses around certain magnetic and classical group symbols to flag
alternate axis settings. These groups are physically the same abstract group as
their unparenthesized counterparts, but oriented to a rotated reference frame:

| Parenthesized symbol | Unparenthesized standard | Relationship |
|---|---|---|
| (2'm'm) | mm2 family | C<sub>2v</sub> in rotated orthorhombic setting (m2m) |
| (-4'm2') | -42m family | D<sub>2d</sub> in alternate tetragonal setting (-4m2) |
| (-6'2m') | -6m2 family | D<sub>3h</sub> in rotated hexagonal setting (-62m) |
| (-62m) | -6m2 | D<sub>3h</sub> with swapped HM position labels |
| (-4m2) | -42m | D<sub>2d</sub> with swapped HM position labels |
| (m2m) | mm2 | C<sub>2v</sub> with permuted orthorhombic axes |

ITC Table 1.5.2.3 writes the same short HM symbols without parentheses.

---

## 3. The Axis-Convention Difference (Main Finding)

In the **trigonal and hexagonal** systems the second and the third position of an HM symbol refer to
different directions in Birss and in ITC. With x along **a** in both, the same symbol stands for two
orientations, 30° apart about z, in 15 of the 90 groups, and the tensor forms in Cartesian axes differ
(§3.3).

### 3.1 The rule

Birss fixes the Cartesian axes by the symmetry elements: z is the main axis, and y a 2-fold axis or "a
normal to a crystal surface" (p. 35), in Table 4a ("Orientation of reference axes") a 2-fold axis or the
normal of a mirror plane. How they lie to the axes of
the lattice the book shows by one example, Fig. 1.1b (p. 5, a hexagonal close-packed metal): x is along an
a axis, antiparallel to **a**<sub>2</sub>. The text to it recommends to relate the coordinate axes to the
crystallographic axes "in some simple way" (p. 6).

ITC name the directions of the lattice. A 2-fold axis is named by its direction, a mirror plane by its
**normal** (ITC Vol. A, §2.1.3.4 and Table 2.1.3.1).

**This comparison takes the example as the rule for all trigonal and hexagonal groups**, as birss-app does:
x along **a** (= **a**<sub>1</sub>) and z along **c**, for Birss as for ITC; y is then the direction [120].
The book does not state it for the single groups.

| Position | Birss | ITC |
|---|---|---|
| 2 | **y** = [120], and the directions at 120° to it | **x** = [100], and [010], [-1-10] |
| 3 | **x** = [100], and the directions at 120° to it | [1-10], **[120]** = y, [-2-10] |

The generating matrices follow Birss's rule: σ(2) = [2_y] and σ(4) = [-2_y] put the element of the
second position at y (`conventions-reference.md`, §2). With x along **a** the two rules exchange the
second and the third position.

### 3.2 Example: -6m2 (D<sub>3h</sub>)

| | Mirror planes | Normals at | 2-fold axes at | Rank 3, polar i-tensor |
|---|---|---|---|---|
| **Birss** -6m2 | σ(4) = [-2_y]: normal to y, **containing** the a axes | 30°, 90°, 150° | 0°, 60°, 120° (a axes) | xxx = -yyx = -yxy = -xyy (Table 4e, R3) |
| **ITC** -6m2 | -x+y,y,z (Vol. A, Table 3.2.3.2, p. 762): **normal** to the a axes | 0°, 60°, 120° (a axes) | 30°, 90°, 150° | yyy = -xxy = -xyx = -yxx |
| **ITC** -62m | x-y,-y,z (p. 763): normal to y | 30°, 90°, 150° | 0°, 60°, 120° (a axes) | as Birss -6m2 |

(Angles from x; a mirror plane and its normal are the same for opposite directions.)

Birss's -6m2 is therefore the -62m of ITC, and the -6m2 of ITC is Birss's (-62m).

### 3.3 The groups concerned

What the exchange of the two positions does depends on whether a rotation by 30° about z leaves the group
as it is:

1. **It does.** The orientation is no question. These are the groups without lateral elements (3, -3, 6,
   -6, 6/m and their magnetic groups), and those whose lateral elements at 30° are alike: 622, 6mm,
   6/mmm, 62'2', 6m'm', 6/mm'm', 6/m'm'm', 6/m'mm.
2. **It does not, and both sources print the same symbol.** The orientations are 30° apart. These are 15
   of the 90 groups; the unprimed part of each has a 3-fold and no 6-fold rotation axis:
   - 32, 3m, -3m, -6m2;
   - 32', 3m', -3m', -3'm', -3'm;
   - 6'22', 6'mm', -6'2m', -6'm2', -6m'2', 6'/m'mm'.

   The grey groups of the first four have the same difference. ITC distinguish the two orientations of
   the trigonal groups in the full symbol: with x along **a**, Birss's 3m is ITC's 31m, not 3m1.
3. **It does not, and the symbols differ.** The orientations are the same. This is the case of one group,
   6'/mm'm (Birss) = 6'/mmm' (ITC): the mirror planes normal to the a axes are without a prime in both.
   They are named in the third position by Birss, in the second by ITC.

### 3.4 Tetragonal: no difference

In the tetragonal system y is the direction [010], which belongs to the second position in ITC as in
Birss. The symbols and the orientations of 422, 4mm, -42m, 4/mmm and of their magnetic groups agree.

---

## 4. Other Convention Differences

### 4.1 Monoclinic unique axis

| | Unique axis | Generator for class 2 |
|---|---|---|
| Birss | z | σ(3) = [2_z] |
| ITC (standard) | b (= y) | 2-fold along b |

Birss's monoclinic tensor forms have z as the unique axis, while ITC uses b.
When comparing, relabel z ↔ b.

### 4.2 Mirror notation

ITC writes mirrors as **m** with a subscript indicating the normal direction:
m<sub>x</sub>, m<sub>y</sub>, m<sub>z</sub>, m<sub>xy</sub>.

Birss writes the same mirrors as improper 2-fold rotations:
-2<sub>x</sub>, -2<sub>y</sub>, -2<sub>z</sub>, -2<sub>xy</sub>.

These are the same operations — a mirror ⊥ n is identical to a 2-fold
roto-inversion about n. Birss's notation is algebraically convenient (all
symmetry operations are expressed as rotations or roto-inversions), while ITC's
is more intuitive for identifying mirror planes.

### 4.3 Crystal system classification

ITC places the five trigonal point groups (3, -3, 32, 3m, -3m) within the
**hexagonal system** (as a "trigonal" subsystem sharing the hexagonal lattice).
Birss lists them as a separate **trigonal system**. This is a classification
convention with no effect on the group symbols or tensor forms.

### 4.4 ITC full HM symbols for trigonal groups

ITC Table 1.5.2.3 (Vol. D) lists both short and full HM symbols. The full forms
for trigonal groups carry a trailing "1" to specify the setting:

| Short (both sources) | ITC full | Meaning of "1" |
|---|---|---|
| 32 | 321 | 2-fold labeling at [100], nothing at [120] |
| 3m | 3m1 | mirror labeling at [100], nothing at [120] |
| -3m | -3 2/m 1 | same |

Birss uses short forms exclusively, which do not encode the setting.

### 4.5 Shubnikov symbols

Both Birss and ITC list Shubnikov symbols for the magnetic groups (Birss Table 6
column 3, ITC Table 1.5.2.3 column 3). The conventions are compatible: Birss's
`m.6:m`, `m.6':m'`, etc. follow the standard Shubnikov dot/colon system.
The Shubnikov symbols of all 90 groups agree between the two tables (compared
2026-11-19, with ITC Table 1.5.2.3 read from page images, since the text layer
of the ITC PDF loses the primes; see the pass-6 note in `table-6.md`).

### 4.6 ITC internal inconsistency: -62m vs -6m2

ITC itself uses different settings for D<sub>3h</sub> in different volumes:

| Source | D<sub>3h</sub> symbol | Setting |
|---|---|---|
| ITC Vol. A, Table 3.2.1.4 (primary listing) | **-62m** | 2 in pos.2, m in pos.3 |
| ITC Vol. A, Table 3.2.3.2 (detailed descriptions) | both -6m2 and -62m | both settings described |
| ITC Vol. D, Table 1.5.2.3 (magnetic groups) | **-6m2** | m in pos.2, 2 in pos.3 |
| Birss, Tables 3/6/7 | **-6m2** | m in pos.2, 2 in pos.3 |

Birss prints the symbol of ITC Vol. D, for the orientation that ITC call -62m (§3.2), which is the one of
the primary listing of ITC Vol. A. Both are valid representations of the same abstract group.

---

## 5. Practical Guidance

When using Birss's tensor forms (Tables 4b–4f) with ITC crystallographic data:

1. **Monoclinic**: Birss z = ITC b. Relabel tensor components accordingly.

2. **Trigonal/Hexagonal tensor components**: For a crystal of one of the groups of
   §3.3, point 2, in the setting of ITC Vol. D, Table 1.5.2.3 (321, 3m1, -6m2, ...), a
   form in Birss's axes can be used in two ways:
   - Keep the form, and take y along the element that the second position names, a
     2-fold axis or the normal of a mirror plane. In this setting it is an a axis.
   - Keep x along **a**, and turn the form by 90° about z, which brings the group into
     the same orientation as a turn by 30°: x becomes y, and y becomes -x.

   A cell of Table 7 in parentheses, such as (R_n), is not in the axes of its group: the
   row of Table 4 holds in axes turned by 30° (`table-7.md`, "Meaning of the brackets").
   For these groups that row is already the form of the second way. The same goes for the
   four cells whose parentheses the book omits, in the rows (-6'2m') and -6m'2'
   (`table-7.md`, book errors).

3. **Magnetic group 6'/mm'm**: This is ITC's 6'/mmm', in the same orientation.
   The components agree, only the symbol differs. Its cells (R_m) and (R_n) in Table 7
   are in turned axes too: turn the row of Table 4 by 90° to have x along **a**.

4. **Mirror notation**: Translate ITC m<sub>x</sub> ↔ Birss -2<sub>x</sub>, etc.

5. **Tetragonal and cubic**: No convention differences. Symbols and tensor
   forms are directly compatible.

6. **Magnetic group m'm'm**: ITC's mm'm' has its unprimed 2-fold axis along x,
   Birss's m'm'm along z. Permute the axes accordingly.

---

## Changelog

- **2026-12-25** (issue #7): §3 rewritten. It said that Birss and ITC describe -6m2 and the
  trigonal groups in the same orientation; with x along **a** in both they are 30° apart, as the
  operations printed in ITC Vol. A, Table 3.2.3.2, show. §2.1 lists the second symbol that differs,
  mm'm' for m'm'm. §2.2, §4.4, §4.6 and §5 follow.
- **2026-12-25**: §3.1 quotes p. 35 as printed; the normal of a mirror plane is from Table 4a.
