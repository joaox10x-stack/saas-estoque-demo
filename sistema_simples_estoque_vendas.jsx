import React, { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Package, Boxes, DollarSign, Plus, Pencil, Trash2, LogOut } from "lucide-react";
import { motion } from "framer-motion";

const initialProducts = [
  { id: 1, name: "Arroz 5kg", price: 32.9, stock: 20 },
  { id: 2, name: "Feijão 1kg", price: 8.5, stock: 35 },
  { id: 3, name: "Óleo 900ml", price: 7.9, stock: 14 },
];

function currency(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(Number(value || 0));
}

function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState("admin@teste.com");
  const [password, setPassword] = useState("123456");

  const handleSubmit = (e) => {
    e.preventDefault();
    onLogin({ email, name: "Administrador" });
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="w-full max-w-md"
      >
        <Card className="rounded-3xl shadow-xl border-0">
          <CardHeader className="space-y-2">
            <CardTitle className="text-3xl font-bold">Sistema simples</CardTitle>
            <p className="text-sm text-slate-500">
              Login fake para teste. Use qualquer dado ou mantenha o padrão.
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Email</Label>
                <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Digite seu email" />
              </div>
              <div className="space-y-2">
                <Label>Senha</Label>
                <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Digite sua senha" />
              </div>
              <Button type="submit" className="w-full rounded-2xl h-11 text-base">
                Entrar
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

function ProductDialog({ trigger, onSave, product }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(
    product || { name: "", price: "", stock: "" }
  );

  React.useEffect(() => {
    setForm(product || { name: "", price: "", stock: "" });
  }, [product, open]);

  const handleSave = () => {
    if (!form.name || form.price === "" || form.stock === "") return;
    onSave({
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
    });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="rounded-3xl">
        <DialogHeader>
          <DialogTitle>{product ? "Editar produto" : "Novo produto"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label>Nome</Label>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Nome do produto"
            />
          </div>
          <div className="space-y-2">
            <Label>Preço</Label>
            <Input
              type="number"
              step="0.01"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              placeholder="0,00"
            />
          </div>
          <div className="space-y-2">
            <Label>Estoque</Label>
            <Input
              type="number"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              placeholder="0"
            />
          </div>
        </div>

        <DialogFooter>
          <Button onClick={handleSave} className="rounded-2xl">
            Salvar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function SistemaSimplesEstoqueVendas() {
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState(initialProducts);
  const [search, setSearch] = useState("");

  const filteredProducts = useMemo(() => {
    return products.filter((p) =>
      p.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [products, search]);

  const totalProducts = products.length;
  const totalStock = products.reduce((acc, item) => acc + item.stock, 0);
  const inventoryValue = products.reduce(
    (acc, item) => acc + item.stock * item.price,
    0
  );

  const addProduct = (data) => {
    const newProduct = {
      id: Date.now(),
      ...data,
    };
    setProducts((prev) => [newProduct, ...prev]);
  };

  const updateProduct = (id, data) => {
    setProducts((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...data } : item))
    );
  };

  const deleteProduct = (id) => {
    setProducts((prev) => prev.filter((item) => item.id !== id));
  };

  const sellProduct = (id) => {
    setProducts((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        if (item.stock <= 0) return item;
        return { ...item, stock: item.stock - 1 };
      })
    );
  };

  if (!user) {
    return <LoginScreen onLogin={setUser} />;
  }

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
        >
          <div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-slate-500 mt-1">Bem-vindo, {user.name}.</p>
          </div>

          <div className="flex gap-2">
            <ProductDialog
              onSave={addProduct}
              trigger={
                <Button className="rounded-2xl h-11 px-5">
                  <Plus className="w-4 h-4 mr-2" />
                  Novo produto
                </Button>
              }
            />

            <Button
              variant="outline"
              className="rounded-2xl h-11"
              onClick={() => setUser(null)}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sair
            </Button>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="rounded-3xl shadow-sm">
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Produtos</p>
                <h2 className="text-3xl font-bold">{totalProducts}</h2>
              </div>
              <Package className="w-8 h-8" />
            </CardContent>
          </Card>

          <Card className="rounded-3xl shadow-sm">
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Itens em estoque</p>
                <h2 className="text-3xl font-bold">{totalStock}</h2>
              </div>
              <Boxes className="w-8 h-8" />
            </CardContent>
          </Card>

          <Card className="rounded-3xl shadow-sm">
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Valor em estoque</p>
                <h2 className="text-3xl font-bold">{currency(inventoryValue)}</h2>
              </div>
              <DollarSign className="w-8 h-8" />
            </CardContent>
          </Card>
        </div>

        <Card className="rounded-3xl shadow-sm border-0">
          <CardHeader className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <CardTitle className="text-xl">Produtos cadastrados</CardTitle>
            <Input
              placeholder="Buscar produto..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-sm rounded-2xl"
            />
          </CardHeader>
          <CardContent>
            <div className="rounded-2xl border overflow-hidden bg-white">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Produto</TableHead>
                    <TableHead>Preço</TableHead>
                    <TableHead>Estoque</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProducts.length > 0 ? (
                    filteredProducts.map((product) => (
                      <TableRow key={product.id}>
                        <TableCell className="font-medium">{product.name}</TableCell>
                        <TableCell>{currency(product.price)}</TableCell>
                        <TableCell>{product.stock}</TableCell>
                        <TableCell>
                          {product.stock > 0 ? (
                            <Badge className="rounded-full">Em estoque</Badge>
                          ) : (
                            <Badge variant="destructive" className="rounded-full">Sem estoque</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex justify-end gap-2">
                            <Button
                              size="sm"
                              className="rounded-xl"
                              onClick={() => sellProduct(product.id)}
                              disabled={product.stock <= 0}
                            >
                              <ShoppingCart className="w-4 h-4 mr-2" />
                              Venda
                            </Button>

                            <ProductDialog
                              product={product}
                              onSave={(data) => updateProduct(product.id, data)}
                              trigger={
                                <Button size="sm" variant="outline" className="rounded-xl">
                                  <Pencil className="w-4 h-4" />
                                </Button>
                              }
                            />

                            <Button
                              size="sm"
                              variant="destructive"
                              className="rounded-xl"
                              onClick={() => deleteProduct(product.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-10 text-slate-500">
                        Nenhum produto encontrado.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
