import React, { useState, useEffect } from "react";
import { Product } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Box, 
  Plus, 
  MoreHorizontal,
  Pencil,
  Trash2,
  Ticket,
  Package
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import ProductForm from "../components/products/ProductForm";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showFormDialog, setShowFormDialog] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productToDelete, setProductToDelete] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    const data = await Product.list('-created_date');
    setProducts(data);
    setIsLoading(false);
  };

  const handleFormSubmit = async (formData) => {
    try {
      if (formData.id) {
        await Product.update(formData.id, formData);
      } else {
        await Product.create(formData);
      }
      setShowFormDialog(false);
      setEditingProduct(null);
      loadData();
    } catch (error) {
      alert(`Error saving product: ${error.message}. You may not have permission.`);
    }
  };
  
  const openAddDialog = () => {
    setEditingProduct(null);
    setShowFormDialog(true);
  };

  const openEditDialog = (product) => {
    setEditingProduct(product);
    setShowFormDialog(true);
  };

  const handleDeleteProduct = async () => {
    if (!productToDelete) return;
    try {
      await Product.delete(productToDelete.id);
      setProductToDelete(null);
      loadData();
    } catch (error) {
      alert(`Error deleting product: ${error.message}. You may not have permission.`);
    }
  };

  const typeIcons = {
    daily_pass: Ticket,
    multi_pass: Package,
    service: Box
  };

  return (
    <div className="p-6 space-y-6 bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Products & Passes
          </h1>
          <p className="text-gray-600 mt-1">Manage one-time purchases like day passes and packages.</p>
        </div>
        <Button onClick={openAddDialog} className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700">
          <Plus className="w-4 h-4 mr-2" />
          Create Product
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => {
          const TypeIcon = typeIcons[product.type] || Box;
          return (
            <Card key={product.id} className={`bg-white/80 backdrop-blur-sm flex flex-col shadow-lg border-2 ${product.is_active ? 'border-green-200' : 'border-gray-200 opacity-70'}`}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="flex items-center gap-2">
                     <TypeIcon className="w-5 h-5 text-blue-600" /> {product.name}
                  </CardTitle>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => openEditDialog(product)}>
                        <Pencil className="mr-2 h-4 w-4" /> Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setProductToDelete(product)} className="text-red-600">
                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <p className="text-sm text-gray-500">{product.description}</p>
              </CardHeader>
              <CardContent className="flex-grow space-y-4">
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold">${product.price}</span>
                  {product.type === 'multi_pass' && (
                    <span className="text-gray-500">for {product.visits_included} visits</span>
                  )}
                </div>
                 <Badge variant="outline" className="capitalize">{product.type.replace('_', ' ')}</Badge>
              </CardContent>
              <CardFooter>
                <Badge variant={product.is_active ? "default" : "secondary"} className={product.is_active ? "bg-green-100 text-green-800" : ""}>
                  {product.is_active ? 'Active' : 'Inactive'}
                </Badge>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      {products.length === 0 && !isLoading && (
        <Card className="bg-white/80 backdrop-blur-sm">
          <CardContent className="text-center py-16">
            <Box className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-600 mb-2">No Products Yet</h3>
            <p className="text-gray-500">Create your first product (e.g., a Day Pass) to get started.</p>
          </CardContent>
        </Card>
      )}

      <Dialog open={showFormDialog} onOpenChange={setShowFormDialog}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{editingProduct?.id ? 'Edit Product' : 'Create New Product'}</DialogTitle>
          </DialogHeader>
          <ProductForm
            product={editingProduct}
            onSubmit={handleFormSubmit}
            onCancel={() => setShowFormDialog(false)}
          />
        </DialogContent>
      </Dialog>
      
      <AlertDialog open={!!productToDelete} onOpenChange={() => setProductToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the product "{productToDelete?.name}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteProduct}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}